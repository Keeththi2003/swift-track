import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { randomUUID } from 'crypto';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrderServiceService implements OnModuleInit, OnModuleDestroy {
  constructor(@Inject('KAFKA_CLIENT') private readonly kafkaClient: ClientKafka) {}

  async onModuleInit() {
    await this.kafkaClient.connect();
  }

  async onModuleDestroy() {
    await this.kafkaClient.close();
  }

  getHello(): string {
    return 'Hello World!';
  }

  async createOrder(payload: CreateOrderDto) {
    const orderId = randomUUID();
    const orderEvent = {
      orderId,
      clientId: payload.clientId,
      items: payload.items,
      priority: payload.priority ?? 'normal',
      status: 'created',
      createdAt: new Date().toISOString(),
    };

    this.kafkaClient.emit('order.created', orderEvent);

    return {
      status: 'accepted',
      orderId,
    };
  }
}
