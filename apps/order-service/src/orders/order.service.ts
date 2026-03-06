import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { v4 as uuid } from 'uuid';
import { DatabaseService } from '../database.service';
import { OrderStatus } from './order-status.enum';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrderService {
  constructor(
    private db: DatabaseService,
    @Inject('KAFKA_SERVICE') private kafkaClient: ClientKafka,
  ) {}

  async createOrder(dto: CreateOrderDto) {
    const totalAmount = dto.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const totalWeight = dto.items.reduce(
      (sum, item) => sum + (item.weight || 0) * item.quantity,
      0,
    );

    const referenceCode = `ORD-${Date.now()}`;
    const client = await this.db.getClient();

    try {
      await client.query('BEGIN');

      const orderId = uuid();

      const orderResult = await client.query(
        `INSERT INTO "order"."orders" (
           "id", "customerId", "status",
           "pickupAddress", "deliveryAddress",
           "contactName", "contactPhone",
           "totalAmount", "currency", "referenceCode",
           "notes", "weight", "scheduledPickup",
           "updatedAt"
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW())
         RETURNING *`,
        [
          orderId,
          dto.customerId,
          OrderStatus.PENDING,
          dto.pickupAddress,
          dto.deliveryAddress,
          dto.contactName,
          dto.contactPhone,
          totalAmount,
          dto.currency || 'USD',
          referenceCode,
          dto.notes || null,
          dto.weight || totalWeight || null,
          dto.scheduledPickup ? new Date(dto.scheduledPickup) : null,
        ],
      );

      const order = orderResult.rows[0];

      for (const item of dto.items) {
        await client.query(
          `INSERT INTO "order"."order_items"
           ("id", "orderId", "productId", "productName", "quantity", "price", "weight")
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            uuid(),
            order.id,
            item.productId,
            item.productName || null,
            item.quantity,
            item.price,
            item.weight || null,
          ],
        );
      }

      await client.query('COMMIT');

      // Emit Kafka event for saga orchestrator
      const event = {
        eventId: uuid(),
        eventType: 'order.created',
        aggregateId: order.id,
        timestamp: new Date().toISOString(),
        version: 1,
        payload: {
          orderId: order.id,
          customerId: order.customerId,
          referenceCode: order.referenceCode,
          pickupAddress: order.pickupAddress,
          deliveryAddress: order.deliveryAddress,
          contactName: order.contactName,
          contactPhone: order.contactPhone,
          totalAmount: order.totalAmount,
          currency: order.currency,
          weight: order.weight,
          notes: order.notes,
          items: dto.items,
        },
      };

      this.kafkaClient.emit('order.created', event);

      // Return order with items
      const itemsResult = await this.db.query(
        `SELECT * FROM "order"."order_items" WHERE "orderId" = $1`,
        [order.id],
      );

      return { ...order, items: itemsResult.rows };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getOrderById(id: string) {
    const orderResult = await this.db.query(
      `SELECT * FROM "order"."orders" WHERE "id" = $1 LIMIT 1`,
      [id],
    );

    const order = orderResult.rows[0];
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }

    const itemsResult = await this.db.query(
      `SELECT * FROM "order"."order_items" WHERE "orderId" = $1`,
      [id],
    );

    return { ...order, items: itemsResult.rows };
  }

  async getOrdersByCustomer(customerId: string) {
    const result = await this.db.query(
      `SELECT * FROM "order"."orders"
       WHERE "customerId" = $1
       ORDER BY "createdAt" DESC`,
      [customerId],
    );

    return result.rows;
  }

  async getAllOrders(status?: string) {
    let query = `SELECT * FROM "order"."orders"`;
    const params: any[] = [];

    if (status) {
      query += ` WHERE "status" = $1`;
      params.push(status);
    }

    query += ` ORDER BY "createdAt" DESC`;

    const result = await this.db.query(query, params);
    return result.rows;
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    const order = await this.db.query(
      `SELECT * FROM "order"."orders" WHERE "id" = $1 LIMIT 1`,
      [orderId],
    );

    if (!order.rows[0]) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    const result = await this.db.query(
      `UPDATE "order"."orders"
       SET "status" = $2, "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [orderId, status],
    );

    return result.rows[0];
  }

  async cancelOrder(orderId: string, customerId: string) {
    const orderResult = await this.db.query(
      `SELECT * FROM "order"."orders" WHERE "id" = $1 LIMIT 1`,
      [orderId],
    );

    const order = orderResult.rows[0];
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    // Only allow cancellation of PENDING or CONFIRMED orders
    if (
      order.status !== OrderStatus.PENDING &&
      order.status !== OrderStatus.CONFIRMED
    ) {
      throw new BadRequestException(
        `Cannot cancel order in ${order.status} status`,
      );
    }

    // Verify ownership
    if (order.customerId !== customerId) {
      throw new BadRequestException('You can only cancel your own orders');
    }

    const result = await this.db.query(
      `UPDATE "order"."orders"
       SET "status" = $2, "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [orderId, OrderStatus.CANCELLED],
    );

    // Emit cancellation event for saga to handle compensating transactions
    const event = {
      eventId: uuid(),
      eventType: 'order.cancelled',
      aggregateId: orderId,
      timestamp: new Date().toISOString(),
      version: 1,
      payload: {
        orderId,
        customerId: order.customerId,
        referenceCode: order.referenceCode,
        previousStatus: order.status,
      },
    };

    this.kafkaClient.emit('order.cancelled', event);

    return result.rows[0];
  }

  async updateEstimatedDelivery(orderId: string, estimatedDelivery: Date) {
    const result = await this.db.query(
      `UPDATE "order"."orders"
       SET "estimatedDelivery" = $2, "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [orderId, estimatedDelivery],
    );

    if (!result.rows[0]) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    return result.rows[0];
  }
}
