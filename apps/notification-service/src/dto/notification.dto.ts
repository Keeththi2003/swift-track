import { NotificationChannel, NotificationType } from '../notification.enums';

export class CreateNotificationDto {
  userId: string;
  orderId?: string;
  type: NotificationType;
  title: string;
  message: string;
  channel?: NotificationChannel;
  metadata?: Record<string, any>;
}

export class MarkAsReadDto {
  notificationIds: string[];
}
