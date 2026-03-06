import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrderService } from './order.service';
import { OrderStatus } from './order-status.enum';

@Controller()
export class OrderEventsController {
  private readonly logger = new Logger(OrderEventsController.name);

  constructor(private readonly orderService: OrderService) {}

  @MessagePattern('order.confirmed')
  async handleConfirmed(@Payload() message: any) {
    const { orderId } = message.payload;
    this.logger.log(`Order confirmed: ${orderId}`);
    await this.orderService.updateStatus(orderId, OrderStatus.CONFIRMED);
  }

  @MessagePattern('order.failed')
  async handleFailed(@Payload() message: any) {
    const { orderId } = message.payload;
    this.logger.log(`Order failed: ${orderId}`);
    await this.orderService.updateStatus(orderId, OrderStatus.FAILED);
  }

  @MessagePattern('order.processing')
  async handleProcessing(@Payload() message: any) {
    const { orderId } = message.payload;
    this.logger.log(`Order processing: ${orderId}`);
    await this.orderService.updateStatus(orderId, OrderStatus.PROCESSING);
  }

  @MessagePattern('order.dispatched')
  async handleDispatched(@Payload() message: any) {
    const { orderId } = message.payload;
    this.logger.log(`Order dispatched: ${orderId}`);
    await this.orderService.updateStatus(orderId, OrderStatus.DISPATCHED);
  }

  @MessagePattern('order.in_transit')
  async handleInTransit(@Payload() message: any) {
    const { orderId } = message.payload;
    this.logger.log(`Order in transit: ${orderId}`);
    await this.orderService.updateStatus(orderId, OrderStatus.IN_TRANSIT);
  }

  @MessagePattern('order.out_for_delivery')
  async handleOutForDelivery(@Payload() message: any) {
    const { orderId } = message.payload;
    this.logger.log(`Order out for delivery: ${orderId}`);
    // Keep as IN_TRANSIT in order status (no separate OUT_FOR_DELIVERY in order enum)
    await this.orderService.updateStatus(orderId, OrderStatus.IN_TRANSIT);
  }

  @MessagePattern('delivery.completed')
  async handleDelivered(@Payload() message: any) {
    const { orderId } = message.payload;
    this.logger.log(`Order delivered: ${orderId}`);
    await this.orderService.updateStatus(orderId, OrderStatus.DELIVERED);

    // Update estimated delivery to actual delivery time
    if (message.payload.deliveredAt) {
      await this.orderService.updateEstimatedDelivery(
        orderId,
        new Date(message.payload.deliveredAt),
      );
    }
  }

  @MessagePattern('delivery.failed')
  async handleDeliveryFailed(@Payload() message: any) {
    const { orderId } = message.payload;
    this.logger.log(`Delivery failed for order: ${orderId}`);
    await this.orderService.updateStatus(orderId, OrderStatus.FAILED);
  }
}
