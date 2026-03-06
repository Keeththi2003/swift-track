import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationService } from './notification-service.service';
import { NotificationType } from './notification.enums';

@Controller()
export class NotificationEventsController {
  private readonly logger = new Logger(NotificationEventsController.name);

  constructor(private readonly notificationService: NotificationService) {}

  /** Unwrap event envelope: events come as { payload: { ... } } */
  private unwrap(data: any): any {
    return data?.payload ?? data;
  }

  @EventPattern('order.created')
  async handleOrderCreated(@Payload() data: any) {
    const p = this.unwrap(data);
    this.logger.log(`Event order.created — Order ${p.orderId}`);
    await this.notificationService.createNotification({
      userId: p.customerId,
      orderId: p.orderId,
      type: NotificationType.ORDER_CREATED,
      title: 'Order Created',
      message: `Your order #${p.orderId.slice(0, 8)} has been created and is being processed.`,
      metadata: { orderId: p.orderId },
    });
  }

  @EventPattern('order.confirmed')
  async handleOrderConfirmed(@Payload() data: any) {
    const p = this.unwrap(data);
    const orderId = p.orderId;
    this.logger.log(`Event order.confirmed — Order ${orderId}`);
    await this.notificationService.createNotification({
      userId: p.customerId,
      orderId,
      type: NotificationType.ORDER_CONFIRMED,
      title: 'Order Confirmed',
      message: `Your order #${orderId.slice(0, 8)} has been confirmed.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.processing')
  async handleOrderProcessing(@Payload() data: any) {
    const p = this.unwrap(data);
    const orderId = p.orderId;
    this.logger.log(`Event order.processing — Order ${orderId}`);
    await this.notificationService.createNotification({
      userId: p.customerId,
      orderId,
      type: NotificationType.ORDER_PROCESSING,
      title: 'Order Processing',
      message: `Your order #${orderId.slice(0, 8)} is now being processed.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.dispatched')
  async handleOrderDispatched(@Payload() data: any) {
    const p = this.unwrap(data);
    const orderId = p.orderId;
    this.logger.log(`Event order.dispatched — Order ${orderId}`);
    await this.notificationService.createNotification({
      userId: p.customerId,
      orderId,
      type: NotificationType.ORDER_DISPATCHED,
      title: 'Order Dispatched',
      message: `Your order #${orderId.slice(0, 8)} has been dispatched and is on its way.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.in_transit')
  async handleOrderInTransit(@Payload() data: any) {
    const p = this.unwrap(data);
    const orderId = p.orderId;
    this.logger.log(`Event order.in_transit — Order ${orderId}`);
    await this.notificationService.createNotification({
      userId: p.customerId,
      orderId,
      type: NotificationType.ORDER_IN_TRANSIT,
      title: 'Order In Transit',
      message: `Your order #${orderId.slice(0, 8)} is in transit.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.cancelled')
  async handleOrderCancelled(@Payload() data: any) {
    const p = this.unwrap(data);
    const orderId = p.orderId;
    this.logger.log(`Event order.cancelled — Order ${orderId}`);
    await this.notificationService.createNotification({
      userId: p.customerId,
      orderId,
      type: NotificationType.ORDER_CANCELLED,
      title: 'Order Cancelled',
      message: `Your order #${orderId.slice(0, 8)} has been cancelled.`,
      metadata: { orderId },
    });
  }

  @EventPattern('order.failed')
  async handleOrderFailed(@Payload() data: any) {
    const p = this.unwrap(data);
    const orderId = p.orderId;
    this.logger.log(`Event order.failed — Order ${orderId}`);
    await this.notificationService.createNotification({
      userId: p.customerId,
      orderId,
      type: NotificationType.ORDER_FAILED,
      title: 'Order Failed',
      message: `Your order #${orderId.slice(0, 8)} has failed. Please contact support.`,
      metadata: { orderId, reason: p.reason },
    });
  }

  @EventPattern('driver.assigned')
  async handleDriverAssigned(@Payload() data: any) {
    const p = this.unwrap(data);
    this.logger.log(`Event driver.assigned — Order ${p.orderId}`);

    // Notify the customer
    if (p.customerId) {
      await this.notificationService.createNotification({
        userId: p.customerId,
        orderId: p.orderId,
        type: NotificationType.DRIVER_ASSIGNED,
        title: 'Driver Assigned',
        message: `A driver has been assigned to your order #${p.orderId?.slice(0, 8)}.`,
        metadata: { orderId: p.orderId, driverId: p.driverId },
      });
    }

    // Notify the driver
    if (p.driverUserId ?? p.driverId) {
      await this.notificationService.createNotification({
        userId: p.driverUserId ?? p.driverId,
        orderId: p.orderId,
        type: NotificationType.DRIVER_ASSIGNED,
        title: 'New Delivery Assignment',
        message: `You have been assigned a new delivery for order #${p.orderId?.slice(0, 8)}.`,
        metadata: { orderId: p.orderId, assignmentId: p.assignmentId },
      });
    }
  }

  @EventPattern('shipment.stage_updated')
  async handleShipmentStageUpdated(@Payload() data: any) {
    const p = this.unwrap(data);
    this.logger.log(
      `Event shipment.stage_updated — Shipment ${p.shipmentId}, Stage ${p.stage}`,
    );

    if (p.customerId) {
      await this.notificationService.createNotification({
        userId: p.customerId,
        orderId: p.orderId,
        type: NotificationType.SHIPMENT_UPDATE,
        title: 'Shipment Update',
        message: `Your shipment for order #${p.orderId?.slice(0, 8)} is now: ${p.stage}.`,
        metadata: {
          orderId: p.orderId,
          shipmentId: p.shipmentId,
          stage: p.stage,
        },
      });
    }
  }

  @EventPattern('delivery.completed')
  async handleDeliveryCompleted(@Payload() data: any) {
    const p = this.unwrap(data);
    this.logger.log(`Event delivery.completed — Order ${p.orderId}`);

    if (p.customerId) {
      await this.notificationService.createNotification({
        userId: p.customerId,
        orderId: p.orderId,
        type: NotificationType.DELIVERY_COMPLETED,
        title: 'Delivery Completed',
        message: `Your order #${p.orderId?.slice(0, 8)} has been delivered successfully!`,
        metadata: { orderId: p.orderId },
      });
    }
  }

  @EventPattern('delivery.failed')
  async handleDeliveryFailed(@Payload() data: any) {
    const p = this.unwrap(data);
    this.logger.log(`Event delivery.failed — Order ${p.orderId}`);

    if (p.customerId) {
      await this.notificationService.createNotification({
        userId: p.customerId,
        orderId: p.orderId,
        type: NotificationType.DELIVERY_FAILED,
        title: 'Delivery Failed',
        message: `Delivery for order #${p.orderId?.slice(0, 8)} has failed. ${p.reason ?? ''}`,
        metadata: { orderId: p.orderId, reason: p.reason },
      });
    }
  }
}
