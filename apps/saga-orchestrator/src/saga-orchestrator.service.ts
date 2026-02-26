import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { OrderCreatedEvent, SagaContext } from './events/order.event';

declare global {
  var sagaContextStore: Map<string, SagaContext>;
}

if (!global.sagaContextStore) {
  global.sagaContextStore = new Map();
}

@Injectable()
export class SagaOrchestratorService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SagaOrchestratorService.name);

  constructor(@Inject('KAFKA_CLIENT') private readonly kafkaClient: ClientKafka) {}

  async onModuleInit() {
    await this.kafkaClient.connect();
    this.listenToOrderCreated();
  }

  async onModuleDestroy() {
    await this.kafkaClient.close();
  }

  private listenToOrderCreated() {
    this.kafkaClient.subscribeToResponseOf('order.created');

    this.kafkaClient
      .asObservable()
      .subscribe(
        async (message) => {
          const event: OrderCreatedEvent = message.data;
          this.logger.log(`[SAGA] Received event: order.created for ${event.orderId}`);
          await this.processSaga(event);
        },
        (error) => {
          this.logger.error(`Error listening to order.created: ${error.message}`);
        }
      );
  }

  private async processSaga(event: OrderCreatedEvent) {
    const sagaContext: SagaContext = {
      orderId: event.orderId,
      clientId: event.clientId,
      items: event.items,
      priority: event.priority,
      sagaStatus: 'in-progress',
    };

    global.sagaContextStore.set(event.orderId, sagaContext);

    try {
      // Step 1: Confirm order with CMS
      this.logger.log(`[SAGA] Step 1: Confirming order with CMS for ${event.orderId}`);
      const cmsResult = await this.callCmsAdapter(sagaContext);
      sagaContext.cmsStatus = cmsResult.status;
      this.logger.log(`[SAGA] CMS confirmed: ${cmsResult.status}`);

      // Step 2: Get optimal route from ROS
      this.logger.log(`[SAGA] Step 2: Getting route from ROS for ${event.orderId}`);
      const rosResult = await this.callRosAdapter(sagaContext);
      sagaContext.rosRoute = rosResult.route;
      this.logger.log(`[SAGA] ROS returned route: ${JSON.stringify(rosResult.route)}`);

      // Step 3: Confirm package in WMS
      this.logger.log(`[SAGA] Step 3: Confirming package in WMS for ${event.orderId}`);
      const wmsResult = await this.callWmsAdapter(sagaContext);
      sagaContext.wmsStatus = wmsResult.status;
      this.logger.log(`[SAGA] WMS confirmed: ${wmsResult.status}`);

      // All steps complete
      sagaContext.sagaStatus = 'completed';
      this.logger.log(`[SAGA] Saga completed successfully for ${event.orderId}`);
      await this.publishSagaCompleted(sagaContext);
    } catch (error) {
      this.logger.error(`[SAGA] Saga failed: ${error.message}`);
      sagaContext.sagaStatus = 'failed';
      await this.publishSagaFailed(sagaContext, error.message);
    }
  }

  private async callCmsAdapter(context: SagaContext): Promise<any> {
    const url = `${process.env.CMS_ADAPTER_URL || 'http://cms-adapter:3000'}/cms/confirm`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: context.orderId, clientId: context.clientId }),
    });

    if (!response.ok) {
      throw new Error(`CMS Adapter failed: ${response.statusText}`);
    }
    return response.json();
  }

  private async callRosAdapter(context: SagaContext): Promise<any> {
    const url = `${process.env.ROS_ADAPTER_URL || 'http://ros-adapter:3000'}/ros/optimize-route`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: context.orderId,
        items: context.items,
        priority: context.priority,
      }),
    });

    if (!response.ok) {
      throw new Error(`ROS Adapter failed: ${response.statusText}`);
    }
    return response.json();
  }

  private async callWmsAdapter(context: SagaContext): Promise<any> {
    const url = `${process.env.WMS_ADAPTER_URL || 'http://wms-adapter:3000'}/wms/confirm-package`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: context.orderId, items: context.items }),
    });

    if (!response.ok) {
      throw new Error(`WMS Adapter failed: ${response.statusText}`);
    }
    return response.json();
  }

  private async publishSagaCompleted(context: SagaContext) {
    this.kafkaClient.emit('saga.completed', {
      orderId: context.orderId,
      status: 'completed',
      cmsStatus: context.cmsStatus,
      rosRoute: context.rosRoute,
      wmsStatus: context.wmsStatus,
      completedAt: new Date().toISOString(),
    });
  }

  private async publishSagaFailed(context: SagaContext, reason: string) {
    this.kafkaClient.emit('saga.failed', {
      orderId: context.orderId,
      status: 'failed',
      reason,
      failedAt: new Date().toISOString(),
    });
  }
  async processSagaManual(payload: any) {
    const event: OrderCreatedEvent = {
      orderId: payload.orderId,
      clientId: payload.clientId,
      items: payload.items,
      priority: payload.priority || 'normal',
      createdAt: new Date().toISOString(),
    };

    await this.processSaga(event);
    return { status: 'saga_initiated', orderId: payload.orderId };
  }

  getSagaStatus(orderId: string) {
    const context = global.sagaContextStore.get(orderId);
    if (!context) {
      return { status: 'not_found', orderId };
    }
    return context;
  }
  getHello(): string {
    return 'Hello World!';
  }
}
