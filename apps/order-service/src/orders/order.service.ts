import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClientKafka } from '@nestjs/microservices';
import { Prisma } from '@prisma/client';
import { v4 as uuid } from 'uuid';

type OrderStatus = Prisma.OrderGetPayload<true>['status'];

@Injectable()
export class OrderService {
  constructor(
    private prisma: PrismaService,
    @Inject('KAFKA_SERVICE') private kafkaClient: ClientKafka,
  ) {}

  async createOrder(dto: any) {
    const totalAmount = dto.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const referenceCode = `ORD-${Date.now()}`;

    const order = await this.prisma.order.create({
      data: {
        customerId: dto.customerId,
        status: 'PENDING',
        pickupAddress: dto.pickupAddress,
        deliveryAddress: dto.deliveryAddress,
        contactName: dto.contactName,
        contactPhone: dto.contactPhone,
        totalAmount,
        currency: dto.currency || 'USD',
        referenceCode,
        items: {
          create: dto.items,
        },
      },
    });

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
  }

  async updateStatus(orderId: string, status: string) {
    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: status as any },
    });
  }

  async getOrderById(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
  }
}
