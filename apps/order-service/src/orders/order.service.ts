import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { v4 as uuid } from 'uuid';
import { DatabaseService } from '../database.service';
import { OrderStatus } from './order-status.enum';

@Injectable()
export class OrderService {
  constructor(
    private db: DatabaseService,
    @Inject('KAFKA_SERVICE') private kafkaClient: ClientKafka,
  ) {}

  async createOrder(dto: any) {
    const totalAmount = dto.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const referenceCode = `ORD-${Date.now()}`;

    const client = await this.db.getClient();

    try {
      await client.query('BEGIN');

      const orderId = uuid();

      const orderResult = await client.query(
        `INSERT INTO "order"."orders" (
           "id",
           "customerId",
           "status",
           "pickupAddress",
           "deliveryAddress",
           "contactName",
           "contactPhone",
           "totalAmount",
           "currency",
           "referenceCode"
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING
           "id",
           "customerId",
           "status",
           "pickupAddress",
           "deliveryAddress",
           "contactName",
           "contactPhone",
           "totalAmount",
           "currency",
           "referenceCode",
           "createdAt",
           "updatedAt"`,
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
        ],
      );

      const order = orderResult.rows[0];

      for (const item of dto.items) {
        const itemId = uuid();

        await client.query(
          `INSERT INTO "order"."order_items" (
             "id",
             "orderId",
             "productId",
             "quantity",
             "price"
           )
           VALUES ($1, $2, $3, $4, $5)`,
          [
            itemId,
            order.id,
            item.productId,
            item.quantity,
            item.price,
          ],
        );
      }

      await client.query('COMMIT');

    const event = {
      eventId: uuid(),
      eventType: 'order.created',
      aggregateId: order.id,
      timestamp: new Date().toISOString(),
      version: 1,
      payload: {
        orderId: order.id,
        customerId: order.customerId,
        pickupAddress: order.pickupAddress,
        deliveryAddress: order.deliveryAddress,
        contactName: order.contactName,
        contactPhone: order.contactPhone,
        totalAmount: order.totalAmount,
        currency: order.currency,
      },
    };

      this.kafkaClient.emit('order.created', event);

      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    const result = await this.db.query(
      `UPDATE "order"."orders"
       SET "status" = $2,
           "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING
         "id",
         "customerId",
         "status",
         "pickupAddress",
         "deliveryAddress",
         "contactName",
         "contactPhone",
         "totalAmount",
         "currency",
         "referenceCode",
         "createdAt",
         "updatedAt"`,
      [orderId, status],
    );

    return result.rows[0];
  }

  async getOrderById(id: string) {
    const orderResult = await this.db.query(
      `SELECT
         "id",
         "customerId",
         "status",
         "pickupAddress",
         "deliveryAddress",
         "contactName",
         "contactPhone",
         "totalAmount",
         "currency",
         "referenceCode",
         "createdAt",
         "updatedAt"
       FROM "order"."orders"
       WHERE "id" = $1
       LIMIT 1`,
      [id],
    );

    const order = orderResult.rows[0];

    if (!order) {
      return null;
    }

    const itemsResult = await this.db.query(
      `SELECT
         "id",
         "orderId",
         "productId",
         "quantity",
         "price"
       FROM "order"."order_items"
       WHERE "orderId" = $1`,
      [id],
    );

    return {
      ...order,
      items: itemsResult.rows,
    };
  }
}
