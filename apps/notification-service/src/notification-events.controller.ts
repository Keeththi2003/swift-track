import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationService } from './notification-service.service';
import { NotificationType } from './notification.enums';

@Controller()
export class NotificationEventsController {
  private readonly logger = new Logger(NotificationEventsController.name);

  constructor(private readonly notificationService: NotificationService) {}

  @EventPattern('order.created')
  async handleOrderCreated(@Payload() data: any) {
    this.logger.log(`Event order.created — Order ${data.id}`);
    await this.notificationService.createNotification({
      userId: data.customerId,
      orderId: data.id,
      type: NotificationType.ORDER_CREATED,
      title: 'Order Created',
      message: `Your order #${data.id.slice(0, 8)} has been created and is being processed.`,
      metadata: { orderId: data.id },
    });
  }

  @EventPattern('order.confirmed')
  async handleOrderConfirmed(@Payload() data: any) {
    this.logger.log(`Event order.confirmed — Order ${data.orderId ?? data.id}`);
    const orderId = data.orderId ?? data.id;
    await this.notificationService.createNotification({
      userId: data.customerId,
      orderId,
      type: NotificationType.ORDER_CONFIRMED,
      title: 'Order Confirmed',
      message: `Your order #${orderId.slice(0, 8)} has been confirmed.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.processing')
  async handleOrderProcessing(@Payload() data: any) {
    this.logger.log(`Event order.processing — Order ${data.orderId ?? data.id}`);
    const orderId = data.orderId ?? data.id;
    await this.notificationService.createNotification({
      userId: data.customerId,
      orderId,
      type: NotificationType.ORDER_PROCESSING,
      title: 'Order Processing',
      message: `Your order #${orderId.slice(0, 8)} is now being processed.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.dispatched')
  async handleOrderDispatched(@Payload() data: any) {
    this.logger.log(`Event order.dispatched — Order ${data.orderId ?? data.id}`);
    const orderId = data.orderId ?? data.id;
    await this.notificationService.createNotification({
      userId: data.customerId,
      orderId,
      type: NotificationType.ORDER_DISPATCHED,
      title: 'Order Dispatched',
      message: `Your order #${orderId.slice(0, 8)} has been dispatched and is on its way.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.in_transit')
  async handleOrderInTransit(@Payload() data: any) {
    this.logger.log(`Event order.in_transit — Order ${data.orderId ?? data.id}`);
    const orderId = data.orderId ?? data.id;
    await this.notificationService.createNotification({
      userId: data.customerId,
      orderId,
      type: NotificationType.ORDER_IN_TRANSIT,
      title: 'Order In Transit',
      message: `Your order #${orderId.slice(0, 8)} is in transit.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.cancelled')
  async handleOrderCancelled(@Payload() data: any) {
    this.logger.log(`Event order.cancelled — Order ${data.orderId ?? data.id}`);
    const orderId = data.orderId ?? data.id;
    await this.notificationService.createNotification({
      userId: data.customerId,
      orderId,
      type: NotificationType.ORDER_CANCELLED,
      title: 'Order Cancelled',
      message: `Your order #${orderId.slice(0, 8)} has been cancelled.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.failed')
  async handleOrderFailed(@Payload() data: any) {
    this.logger.log(`Event order.failed — Order ${data.orderId ?? data.id}`);
    const orderId = data.orderId ?? data.id;
    await this.notificationService.createNotification({
      userId: data.customerId,
      orderId,
      type: NotificationType.ORDER_FAILED,
      title: 'Order Failed',
      message: `Your order #${orderId.slice(0, 8)} has failed. Please contact support.`,
      metadata: { orderId, reason: data.reason },
    });
  }

  @EventPattern('driver.assigned')
  async handleDriverAssigned(@Payload() data: any) {
    this.logger.log(`Event driver.assigned — Order ${data.orderId}`);

    // Notify the customer
    if (data.customerId) {
      await this.notificationService.createNotification({
        userId: data.customerId,
        orderId: data.orderId,
        type: NotificationType.DRIVER_ASSIGNED,
        title: 'Driver Assigned',
        message: `A driver has been assigned to your order #${data.orderId?.slice(0, 8)}.`,
        metadata: { orderId: data.orderId, driverId: data.driverId },
      });
    }

    // Notify the driver
    if (data.driverUserId ?? data.driverId) {
      await this.notificationService.createNotification({
        userId: data.driverUserId ?? data.driverId,
        orderId: data.orderId,
        type: NotificationType.DRIVER_ASSIGNED,
        title: 'New Delivery Assignment',
        message: `You have been assigned a new delivery for order #${data.orderId?.slice(0, 8)}.`,
        metadata: { orderId: data.orderId, assignmentId: data.assignmentId },
      });
    }
  }

  @EventPattern('shipment.stage_updated')
  async handleShipmentStageUpdated(@Payload() data: any) {
    this.logger.log(
      `Event shipment.stage_updated — Shipment ${data.shipmentId}, Stage ${data.stage}`,
    );

    if (data.customerId) {
      await this.notificationService.createNotification({
        userId: data.customerId,
        orderId: data.orderId,
        type: NotificationType.SHIPMENT_UPDATE,
        title: 'Shipment Update',
        message: `Your shipment for order #${data.orderId?.slice(0, 8)} is now: ${data.stage}.`,
        metadata: {
          orderId: data.orderId,
          shipmentId: data.shipmentId,
          stage: data.stage,
        },
      });
    }
  }

  @EventPattern('delivery.completed')
  async handleDeliveryCompleted(@Payload() data: any) {
    this.logger.log(`Event delivery.completed — Order ${data.orderId}`);

    if (data.customerId) {
      await this.notificationService.createNotification({
        userId: data.customerId,
        orderId: data.orderId,
        type: NotificationType.DELIVERY_COMPLETED,
        title: 'Delivery Completed',
        message: `Your order #${data.orderId?.slice(0, 8)} has been delivered successfully!`,
        metadata: { orderId: data.orderId },
      });
    }
  }

  @EventPattern('delivery.failed')
  async handleDeliveryFailed(@Payload() data: any) {
    this.logger.log(`Event delivery.failed — Order ${data.orderId}`);

    if (data.customerId) {
      await this.notificationService.createNotification({
        userId: data.customerId,
        orderId: data.orderId,
        type: NotificationType.DELIVERY_FAILED,
        title: 'Delivery Failed',
        message: `Delivery for order #${data.orderId?.slice(0, 8)} has failed. ${data.reason ?? ''}`,
        metadata: { orderId: data.orderId, reason: data.reason },
      });
    }
  }
}
