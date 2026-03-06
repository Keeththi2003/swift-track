import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { TrackingService } from './tracking-service.service';

@Controller()
export class TrackingEventsController {
  private readonly logger = new Logger(TrackingEventsController.name);

  constructor(private readonly trackingService: TrackingService) {}

  // When saga confirms an order, create a shipment for tracking
  @MessagePattern('order.confirmed')
  async handleOrderConfirmed(@Payload() message: any) {
    const { orderId, pickupAddress, deliveryAddress, client, route, warehouse } = message.payload;
    this.logger.log(`Order confirmed, creating shipment for order ${orderId}`);

    await this.trackingService.createShipment({
      orderId,
      pickupAddress,
      deliveryAddress,
      metadata: { client, route, warehouse },
    });
  }

  // When a driver is assigned to an order via driver-service
  @MessagePattern('driver.assigned')
  async handleDriverAssigned(@Payload() message: any) {
    const { orderId, driverId } = message.payload;
    this.logger.log(`Driver ${driverId} assigned to order ${orderId}`);

    try {
      const shipment = await this.trackingService.getShipmentByOrderId(orderId);
      await this.trackingService.assignDriver(shipment.id, { driverId });
    } catch (error) {
      this.logger.error(
        `Failed to assign driver for order ${orderId}: ${error.message}`,
      );
    }
  }
}
