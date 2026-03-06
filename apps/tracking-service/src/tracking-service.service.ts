import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { v4 as uuid } from 'uuid';
import { DatabaseService } from './database.service';
import { ShipmentStage } from './shipment-stage.enum';
import {
  CreateShipmentDto,
  UpdateLocationDto,
  UpdateStageDto,
  AssignDriverDto,
  CompleteDeliveryDto,
  FailDeliveryDto,
} from './dto/tracking.dto';

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);

  constructor(
    private db: DatabaseService,
    @Inject('KAFKA_SERVICE') private kafkaClient: ClientKafka,
  ) {}

  // ─── CREATE SHIPMENT (triggered by order.confirmed event) ───

  async createShipment(dto: CreateShipmentDto) {
    const id = uuid();

    const result = await this.db.query(
      `INSERT INTO tracking."shipments"
       ("id", "orderId", "currentStage", "pickupAddress", "deliveryAddress", "estimatedDelivery", "metadata", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       RETURNING *`,
      [
        id,
        dto.orderId,
        ShipmentStage.CREATED,
        dto.pickupAddress,
        dto.deliveryAddress,
        dto.estimatedDelivery ? new Date(dto.estimatedDelivery) : null,
        dto.metadata ? JSON.stringify(dto.metadata) : null,
      ],
    );

    const shipment = result.rows[0];

    // Log initial event
    await this.addEvent(shipment.id, ShipmentStage.CREATED, {
      notes: 'Shipment created',
    });

    this.logger.log(`Shipment created for order ${dto.orderId}: ${id}`);
    return shipment;
  }

  // ─── GET SHIPMENT BY ID ───

  async getShipmentById(id: string) {
    const result = await this.db.query(
      `SELECT * FROM tracking."shipments" WHERE "id" = $1 LIMIT 1`,
      [id],
    );

    const shipment = result.rows[0];
    if (!shipment) {
      throw new NotFoundException(`Shipment ${id} not found`);
    }

    const events = await this.db.query(
      `SELECT * FROM tracking."shipment_events"
       WHERE "shipmentId" = $1
       ORDER BY "timestamp" ASC`,
      [id],
    );

    return { ...shipment, events: events.rows };
  }

  // ─── GET SHIPMENT BY ORDER ID (for client portal) ───

  async getShipmentByOrderId(orderId: string) {
    const result = await this.db.query(
      `SELECT * FROM tracking."shipments" WHERE "orderId" = $1 LIMIT 1`,
      [orderId],
    );

    const shipment = result.rows[0];
    if (!shipment) {
      throw new NotFoundException(`No shipment found for order ${orderId}`);
    }

    const events = await this.db.query(
      `SELECT * FROM tracking."shipment_events"
       WHERE "shipmentId" = $1
       ORDER BY "timestamp" ASC`,
      [shipment.id],
    );

    return { ...shipment, events: events.rows };
  }

  // ─── GET SHIPMENTS BY DRIVER (for driver app) ───

  async getShipmentsByDriver(driverId: string) {
    const result = await this.db.query(
      `SELECT * FROM tracking."shipments"
       WHERE "driverId" = $1
       ORDER BY "routeOrder" ASC NULLS LAST, "createdAt" DESC`,
      [driverId],
    );

    return result.rows;
  }

  // ─── GET ALL ACTIVE SHIPMENTS (admin) ───

  async getActiveShipments() {
    const result = await this.db.query(
      `SELECT * FROM tracking."shipments"
       WHERE "currentStage" NOT IN ('DELIVERED', 'FAILED')
       ORDER BY "createdAt" DESC`,
    );

    return result.rows;
  }

  // ─── GET ALL SHIPMENTS (with optional filter) ───

  async getAllShipments(stage?: string) {
    let query = `SELECT * FROM tracking."shipments"`;
    const params: any[] = [];

    if (stage) {
      query += ` WHERE "currentStage" = $1`;
      params.push(stage);
    }

    query += ` ORDER BY "createdAt" DESC`;

    const result = await this.db.query(query, params);
    return result.rows;
  }

  // ─── ASSIGN DRIVER ───

  async assignDriver(shipmentId: string, dto: AssignDriverDto) {
    const shipment = await this.findShipmentOrThrow(shipmentId);

    const result = await this.db.query(
      `UPDATE tracking."shipments"
       SET "driverId" = $2, "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [shipmentId, dto.driverId],
    );

    await this.addEvent(shipmentId, shipment.currentStage, {
      driverId: dto.driverId,
      notes: `Driver ${dto.driverId} assigned`,
    });

    // Notify via Kafka
    this.kafkaClient.emit('shipment.driver_assigned', {
      eventId: uuid(),
      eventType: 'shipment.driver_assigned',
      aggregateId: shipmentId,
      timestamp: new Date().toISOString(),
      payload: {
        shipmentId,
        orderId: shipment.orderId,
        driverId: dto.driverId,
      },
    });

    this.logger.log(`Driver ${dto.driverId} assigned to shipment ${shipmentId}`);
    return result.rows[0];
  }

  // ─── UPDATE STAGE (advance shipment lifecycle) ───

  async updateStage(shipmentId: string, dto: UpdateStageDto) {
    const shipment = await this.findShipmentOrThrow(shipmentId);

    this.validateStageTransition(shipment.currentStage, dto.stage);

    const updates: string[] = [
      `"currentStage" = $2`,
      `"updatedAt" = NOW()`,
    ];
    const params: any[] = [shipmentId, dto.stage];
    let paramIdx = 3;

    if (dto.location) {
      updates.push(`"currentLocation" = $${paramIdx++}`);
      params.push(dto.location);
    }
    if (dto.lat !== undefined) {
      updates.push(`"currentLat" = $${paramIdx++}`);
      params.push(dto.lat);
    }
    if (dto.lng !== undefined) {
      updates.push(`"currentLng" = $${paramIdx++}`);
      params.push(dto.lng);
    }

    const result = await this.db.query(
      `UPDATE tracking."shipments"
       SET ${updates.join(', ')}
       WHERE "id" = $1
       RETURNING *`,
      params,
    );

    await this.addEvent(shipmentId, dto.stage as ShipmentStage, {
      driverId: dto.driverId || shipment.driverId,
      location: dto.location,
      lat: dto.lat,
      lng: dto.lng,
      notes: dto.notes,
    });

    // Emit Kafka event for stage change
    this.kafkaClient.emit('shipment.stage_updated', {
      eventId: uuid(),
      eventType: 'shipment.stage_updated',
      aggregateId: shipmentId,
      timestamp: new Date().toISOString(),
      payload: {
        shipmentId,
        orderId: shipment.orderId,
        previousStage: shipment.currentStage,
        newStage: dto.stage,
        driverId: dto.driverId || shipment.driverId,
        location: dto.location,
      },
    });

    // Also emit corresponding order.* events so order status stays in sync
    const stageToOrderEvent: Record<string, string> = {
      PICKED_UP: 'order.dispatched',
      IN_TRANSIT: 'order.in_transit',
      OUT_FOR_DELIVERY: 'order.out_for_delivery',
    };

    const orderEvent = stageToOrderEvent[dto.stage];
    if (orderEvent) {
      this.kafkaClient.emit(orderEvent, {
        eventId: uuid(),
        eventType: orderEvent,
        aggregateId: shipment.orderId,
        timestamp: new Date().toISOString(),
        payload: {
          orderId: shipment.orderId,
          driverId: dto.driverId || shipment.driverId,
          shipmentId,
        },
      });
    }

    this.logger.log(
      `Shipment ${shipmentId} stage: ${shipment.currentStage} → ${dto.stage}`,
    );
    return result.rows[0];
  }

  // ─── UPDATE LIVE LOCATION (driver app sends GPS) ───

  async updateLocation(shipmentId: string, dto: UpdateLocationDto) {
    await this.findShipmentOrThrow(shipmentId);

    const result = await this.db.query(
      `UPDATE tracking."shipments"
       SET "currentLocation" = $2, "currentLat" = $3, "currentLng" = $4, "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [shipmentId, dto.location, dto.lat || null, dto.lng || null],
    );

    // Emit real-time location update for client tracking
    this.kafkaClient.emit('shipment.location_updated', {
      eventId: uuid(),
      eventType: 'shipment.location_updated',
      aggregateId: shipmentId,
      timestamp: new Date().toISOString(),
      payload: {
        shipmentId,
        orderId: result.rows[0].orderId,
        location: dto.location,
        lat: dto.lat,
        lng: dto.lng,
      },
    });

    return result.rows[0];
  }

  // ─── COMPLETE DELIVERY ───

  async completeDelivery(shipmentId: string, dto: CompleteDeliveryDto) {
    const shipment = await this.findShipmentOrThrow(shipmentId);

    if (
      shipment.currentStage !== ShipmentStage.OUT_FOR_DELIVERY &&
      shipment.currentStage !== ShipmentStage.IN_TRANSIT
    ) {
      throw new BadRequestException(
        `Cannot complete delivery from ${shipment.currentStage} stage`,
      );
    }

    const result = await this.db.query(
      `UPDATE tracking."shipments"
       SET "currentStage" = $2, "proofUrl" = $3, "actualDelivery" = NOW(), "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [shipmentId, ShipmentStage.DELIVERED, dto.proofUrl || null],
    );

    await this.addEvent(shipmentId, ShipmentStage.DELIVERED, {
      driverId: shipment.driverId,
      location: dto.location,
      lat: dto.lat,
      lng: dto.lng,
      notes: dto.notes || 'Delivery completed',
    });

    // Emit delivery completed event — order-service listens to this
    this.kafkaClient.emit('delivery.completed', {
      eventId: uuid(),
      eventType: 'delivery.completed',
      aggregateId: shipmentId,
      timestamp: new Date().toISOString(),
      payload: {
        shipmentId,
        orderId: shipment.orderId,
        driverId: shipment.driverId,
        deliveredAt: new Date().toISOString(),
        proofUrl: dto.proofUrl,
      },
    });

    this.logger.log(`Shipment ${shipmentId} delivered`);
    return result.rows[0];
  }

  // ─── FAIL DELIVERY ───

  async failDelivery(shipmentId: string, dto: FailDeliveryDto) {
    const shipment = await this.findShipmentOrThrow(shipmentId);

    const result = await this.db.query(
      `UPDATE tracking."shipments"
       SET "currentStage" = $2, "failureReason" = $3, "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [shipmentId, ShipmentStage.FAILED, dto.failureReason],
    );

    await this.addEvent(shipmentId, ShipmentStage.FAILED, {
      driverId: shipment.driverId,
      location: dto.location,
      lat: dto.lat,
      lng: dto.lng,
      notes: dto.failureReason,
    });

    // Emit delivery failed event
    this.kafkaClient.emit('delivery.failed', {
      eventId: uuid(),
      eventType: 'delivery.failed',
      aggregateId: shipmentId,
      timestamp: new Date().toISOString(),
      payload: {
        shipmentId,
        orderId: shipment.orderId,
        driverId: shipment.driverId,
        failureReason: dto.failureReason,
      },
    });

    this.logger.log(`Shipment ${shipmentId} failed: ${dto.failureReason}`);
    return result.rows[0];
  }

  // ─── PRIVATE HELPERS ───

  private async findShipmentOrThrow(id: string) {
    const result = await this.db.query(
      `SELECT * FROM tracking."shipments" WHERE "id" = $1 LIMIT 1`,
      [id],
    );

    if (!result.rows[0]) {
      throw new NotFoundException(`Shipment ${id} not found`);
    }

    return result.rows[0];
  }

  private async addEvent(
    shipmentId: string,
    stage: ShipmentStage,
    data: {
      driverId?: string;
      location?: string;
      lat?: number;
      lng?: number;
      notes?: string;
    },
  ) {
    await this.db.query(
      `INSERT INTO tracking."shipment_events"
       ("id", "shipmentId", "driverId", "stage", "location", "lat", "lng", "notes")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        uuid(),
        shipmentId,
        data.driverId || null,
        stage,
        data.location || null,
        data.lat || null,
        data.lng || null,
        data.notes || null,
      ],
    );
  }

  private validateStageTransition(current: string, next: string) {
    const validTransitions: Record<string, string[]> = {
      [ShipmentStage.CREATED]: [ShipmentStage.PICKED_UP, ShipmentStage.FAILED],
      [ShipmentStage.PICKED_UP]: [ShipmentStage.IN_TRANSIT, ShipmentStage.FAILED],
      [ShipmentStage.IN_TRANSIT]: [
        ShipmentStage.OUT_FOR_DELIVERY,
        ShipmentStage.FAILED,
      ],
      [ShipmentStage.OUT_FOR_DELIVERY]: [
        ShipmentStage.DELIVERED,
        ShipmentStage.FAILED,
      ],
    };

    const allowed = validTransitions[current];
    if (!allowed || !allowed.includes(next)) {
      throw new BadRequestException(
        `Invalid stage transition: ${current} → ${next}`,
      );
    }
  }
}
