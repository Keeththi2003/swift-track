import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';

// Saga states for tracking the order processing pipeline
enum SagaState {
  STARTED = 'STARTED',
  CLIENT_VALIDATING = 'CLIENT_VALIDATING',
  CLIENT_VALIDATED = 'CLIENT_VALIDATED',
  ROUTE_OPTIMISING = 'ROUTE_OPTIMISING',
  ROUTE_OPTIMISED = 'ROUTE_OPTIMISED',
  WAREHOUSE_PROCESSING = 'WAREHOUSE_PROCESSING',
  WAREHOUSE_PROCESSED = 'WAREHOUSE_PROCESSED',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

interface SagaInstance {
  orderId: string;
  state: SagaState;
  orderData: any;
  clientData?: any;
  routeData?: any;
  warehouseData?: any;
  error?: string;
  startedAt: string;
}

@Injectable()
export class SagaOrchestratorService {
  private readonly logger = new Logger(SagaOrchestratorService.name);
  private sagas: Map<string, SagaInstance> = new Map();

  constructor(
    @Inject('KAFKA_SERVICE') private readonly kafkaClient: ClientKafka,
  ) {}

  // Step 0: Order created → start saga
  startSaga(event: any) {
    const payload = event.payload || event;
    const orderId = payload.orderId;

    this.logger.log(`Starting saga for order ${orderId}`);

    const saga: SagaInstance = {
      orderId,
      state: SagaState.STARTED,
      orderData: payload,
      startedAt: new Date().toISOString(),
    };

    this.sagas.set(orderId, saga);

    // Step 1: Validate client via CMS
    this.validateClient(saga);
  }

  // Step 1: Send to CMS adapter to validate customer
  private validateClient(saga: SagaInstance) {
    saga.state = SagaState.CLIENT_VALIDATING;
    this.logger.log(`Saga [${saga.orderId}]: Validating client ${saga.orderData.customerId}`);

    this.kafkaClient.emit('saga.validate-client', {
      orderId: saga.orderId,
      clientId: saga.orderData.customerId,
    });
  }

  // Step 1 response: Client validated
  handleClientValidated(data: any) {
    const saga = this.sagas.get(data.orderId);
    if (!saga) return;

    if (!data.success) {
      this.logger.error(`Saga [${saga.orderId}]: Client validation failed`);
      this.compensate(saga, 'Client validation failed');
      return;
    }

    saga.state = SagaState.CLIENT_VALIDATED;
    saga.clientData = data.client;
    this.logger.log(`Saga [${saga.orderId}]: Client validated`);

    // Step 2: Optimise route via ROS
    this.optimiseRoute(saga);
  }

  // Step 2: Send to ROS adapter to get optimised route
  private optimiseRoute(saga: SagaInstance) {
    saga.state = SagaState.ROUTE_OPTIMISING;
    this.logger.log(`Saga [${saga.orderId}]: Optimising route`);

    this.kafkaClient.emit('saga.optimise-route', {
      orderId: saga.orderId,
      pickup: { address: saga.orderData.pickupAddress },
      delivery: { address: saga.orderData.deliveryAddress },
    });
  }

  // Step 2 response: Route optimised
  handleRouteOptimised(data: any) {
    const saga = this.sagas.get(data.orderId);
    if (!saga) return;

    if (!data.success) {
      this.logger.error(`Saga [${saga.orderId}]: Route optimisation failed`);
      this.compensate(saga, 'Route optimisation failed');
      return;
    }

    saga.state = SagaState.ROUTE_OPTIMISED;
    // Flatten route data for easier frontend consumption
    const r = data.route || {};
    saga.routeData = {
      routeId: r.routeId,
      distance: r.optimisedRoute?.distance ? `${r.optimisedRoute.distance} km` : r.distance,
      estimatedTime: r.optimisedRoute?.duration ? `${r.optimisedRoute.duration} min` : r.estimatedTime,
      steps: r.optimisedRoute?.steps || r.steps,
      optimizedPath: r.optimisedRoute?.steps?.map((s: any) => s.instruction).join(' → '),
      optimisedAt: r.optimisedAt,
    };
    this.logger.log(`Saga [${saga.orderId}]: Route optimised`);

    // Step 3: Process in warehouse via WMS
    this.processWarehouse(saga);
  }

  // Step 3: Send to WMS adapter to add package to warehouse
  private processWarehouse(saga: SagaInstance) {
    saga.state = SagaState.WAREHOUSE_PROCESSING;
    this.logger.log(`Saga [${saga.orderId}]: Processing in warehouse`);

    this.kafkaClient.emit('saga.warehouse-process', {
      orderId: saga.orderId,
    });
  }

  // Step 3 response: Warehouse processed
  handleWarehouseProcessed(data: any) {
    const saga = this.sagas.get(data.orderId);
    if (!saga) return;

    if (!data.success) {
      this.logger.error(`Saga [${saga.orderId}]: Warehouse processing failed`);
      this.compensate(saga, 'Warehouse processing failed');
      return;
    }

    saga.state = SagaState.WAREHOUSE_PROCESSED;
    saga.warehouseData = { packageId: data.packageId, status: data.status };
    this.logger.log(`Saga [${saga.orderId}]: Warehouse processed`);

    // All steps passed → complete saga
    this.completeSaga(saga);
  }

  // All steps succeeded → confirm order
  private completeSaga(saga: SagaInstance) {
    saga.state = SagaState.COMPLETED;
    this.logger.log(`Saga [${saga.orderId}]: COMPLETED — All external systems confirmed`);

    // Emit order.confirmed so Order Service, Tracking, Driver, Notification pick it up
    this.kafkaClient.emit('order.confirmed', {
      eventId: `saga-${Date.now()}`,
      eventType: 'order.confirmed',
      aggregateId: saga.orderId,
      timestamp: new Date().toISOString(),
      payload: {
        orderId: saga.orderId,
        customerId: saga.orderData.customerId,
        pickupAddress: saga.orderData.pickupAddress,
        deliveryAddress: saga.orderData.deliveryAddress,
        contactName: saga.orderData.contactName,
        contactPhone: saga.orderData.contactPhone,
        totalAmount: saga.orderData.totalAmount,
        client: saga.clientData,
        route: saga.routeData,
        warehouse: saga.warehouseData,
      },
    });

    // Also mark as processing
    this.kafkaClient.emit('order.processing', {
      eventId: `saga-${Date.now()}`,
      eventType: 'order.processing',
      aggregateId: saga.orderId,
      timestamp: new Date().toISOString(),
      payload: {
        orderId: saga.orderId,
        customerId: saga.orderData.customerId,
      },
    });

    this.sagas.delete(saga.orderId);
  }

  // Compensation: any step fails → mark order as failed
  private compensate(saga: SagaInstance, reason: string) {
    saga.state = SagaState.FAILED;
    saga.error = reason;
    this.logger.error(`Saga [${saga.orderId}]: FAILED — ${reason}. Running compensation.`);

    this.kafkaClient.emit('order.failed', {
      eventId: `saga-${Date.now()}`,
      eventType: 'order.failed',
      aggregateId: saga.orderId,
      timestamp: new Date().toISOString(),
      payload: {
        orderId: saga.orderId,
        customerId: saga.orderData.customerId,
        reason,
        failedAt: saga.state,
      },
    });

    this.sagas.delete(saga.orderId);
  }

  // REST: Get all active sagas (for debugging)
  getActiveSagas() {
    return Array.from(this.sagas.values());
  }
}
