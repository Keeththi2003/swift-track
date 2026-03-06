import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { DriverService } from './driver-service.service';
import { AssignmentStatus } from './driver.enums';

@Controller()
export class DriverEventsController {
  private readonly logger = new Logger(DriverEventsController.name);

  constructor(private readonly driverService: DriverService) {}

  // When saga orchestrator confirms order, auto-assign an available driver
  @MessagePattern('order.confirmed')
  async handleOrderConfirmed(@Payload() message: any) {
    const {
      orderId,
      customerId,
      pickupAddress,
      deliveryAddress,
      contactName,
      contactPhone,
    } = message.payload;

    this.logger.log(`Order confirmed: ${orderId}, looking for available driver`);

    try {
      const availableDrivers = await this.driverService.getAvailableDrivers();

      if (availableDrivers.length === 0) {
        this.logger.warn(`No available drivers for order ${orderId}`);
        return;
      }

      // Assign first available driver (simple round-robin)
      const driver = availableDrivers[0];

      await this.driverService.assignDriver({
        orderId,
        driverId: driver.id,
        customerId,
        pickupAddress,
        deliveryAddress,
        contactName,
        contactPhone,
      });

      this.logger.log(
        `Auto-assigned driver ${driver.id} to order ${orderId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to auto-assign driver for order ${orderId}: ${error.message}`,
      );
    }
  }

  // When a delivery is completed, release the driver (set back to AVAILABLE)
  @MessagePattern('delivery.completed')
  async handleDeliveryCompleted(@Payload() message: any) {
    const { orderId, driverId } = message.payload;
    this.logger.log(`Delivery completed for order ${orderId}, releasing driver ${driverId}`);

    try {
      await this.driverService.releaseDriver(orderId, AssignmentStatus.COMPLETED);
    } catch (error) {
      this.logger.error(
        `Failed to release driver for completed order ${orderId}: ${error.message}`,
      );
    }
  }

  // When a delivery fails, release the driver (set back to AVAILABLE)
  @MessagePattern('delivery.failed')
  async handleDeliveryFailed(@Payload() message: any) {
    const { orderId, driverId } = message.payload;
    this.logger.log(`Delivery failed for order ${orderId}, releasing driver ${driverId}`);

    try {
      await this.driverService.releaseDriver(orderId, AssignmentStatus.FAILED);
    } catch (error) {
      this.logger.error(
        `Failed to release driver for failed order ${orderId}: ${error.message}`,
      );
    }
  }
}
