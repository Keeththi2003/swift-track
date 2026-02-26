import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrderService } from './order-service.service';

@Controller()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @MessagePattern('order.failed')
  async handleOrderFailed(@Payload() message: any) {
    const { orderId } = message.value.payload;

    await this.orderService.updateStatus(orderId, 'FAILED');
  }

  @MessagePattern('order.confirmed')
  async handleOrderConfirmed(@Payload() message: any) {
    const { orderId } = message.value.payload;

    await this.orderService.updateStatus(orderId, 'CONFIRMED');
  }
}