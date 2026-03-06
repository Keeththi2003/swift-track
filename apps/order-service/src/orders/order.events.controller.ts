import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrderService } from './order.service';
import { OrderStatus } from './order-status.enum';

@Controller()
export class OrderEventsController {
  constructor(private readonly orderService: OrderService) {}

  @MessagePattern('order.confirmed')
  async handleConfirmed(@Payload() message: any) {
    const { orderId } = message.value.payload;
    await this.orderService.updateStatus(orderId, OrderStatus.CONFIRMED);
  }

  @MessagePattern('order.failed')
  async handleFailed(@Payload() message: any) {
    const { orderId } = message.value.payload;
    await this.orderService.updateStatus(orderId, OrderStatus.FAILED);
  }

  @MessagePattern('delivery.completed')
  async handleCompleted(@Payload() message: any) {
    const { orderId } = message.value.payload;
    await this.orderService.updateStatus(orderId, OrderStatus.COMPLETED);
  }
}
