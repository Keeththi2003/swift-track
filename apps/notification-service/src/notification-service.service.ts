import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from './database.service';
import { CreateNotificationDto } from './dto/notification.dto';
import {
  NotificationChannel,
  NotificationStatus,
} from './notification.enums';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(private readonly db: DatabaseService) {}

  async createNotification(dto: CreateNotificationDto) {
    const id = randomUUID();
    const channel = dto.channel ?? NotificationChannel.IN_APP;

    const result = await this.db.query(
      `INSERT INTO notification."notifications"
        ("id", "userId", "orderId", "type", "title", "message", "channel", "status", "metadata", "createdAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
       RETURNING *`,
      [
        id,
        dto.userId,
        dto.orderId ?? null,
        dto.type,
        dto.title,
        dto.message,
        channel,
        NotificationStatus.PENDING,
        dto.metadata ? JSON.stringify(dto.metadata) : null,
      ],
    );

    const notification = result.rows[0];

    // Simulate sending — in production this would call email/SMS/push provider
    await this.markAsSent(id);

    this.logger.log(
      `Notification created [${dto.type}] for user ${dto.userId}: ${dto.title}`,
    );

    return notification;
  }

  async getNotificationById(id: string) {
    const result = await this.db.query(
      `SELECT * FROM notification."notifications" WHERE "id" = $1`,
      [id],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException(`Notification ${id} not found`);
    }

    return result.rows[0];
  }

  async getNotificationsByUser(
    userId: string,
    status?: string,
    limit = 50,
    offset = 0,
  ) {
    let query = `SELECT * FROM notification."notifications" WHERE "userId" = $1`;
    const params: any[] = [userId];

    if (status) {
      params.push(status);
      query += ` AND "status" = $${params.length}`;
    }

    query += ` ORDER BY "createdAt" DESC`;

    params.push(limit);
    query += ` LIMIT $${params.length}`;

    params.push(offset);
    query += ` OFFSET $${params.length}`;

    const result = await this.db.query(query, params);
    return result.rows;
  }

  async getUnreadCount(userId: string) {
    const result = await this.db.query(
      `SELECT COUNT(*) as count FROM notification."notifications"
       WHERE "userId" = $1 AND "status" != $2`,
      [userId, NotificationStatus.READ],
    );

    return { count: parseInt(result.rows[0].count, 10) };
  }

  async markAsSent(id: string) {
    const result = await this.db.query(
      `UPDATE notification."notifications"
       SET "status" = $1, "sentAt" = NOW()
       WHERE "id" = $2
       RETURNING *`,
      [NotificationStatus.SENT, id],
    );

    return result.rows[0];
  }

  async markAsRead(notificationIds: string[]) {
    if (notificationIds.length === 0) return { updated: 0 };

    const placeholders = notificationIds
      .map((_, i) => `$${i + 1}`)
      .join(', ');

    const result = await this.db.query(
      `UPDATE notification."notifications"
       SET "status" = '${NotificationStatus.READ}', "readAt" = NOW()
       WHERE "id" IN (${placeholders}) AND "status" != '${NotificationStatus.READ}'
       RETURNING *`,
      notificationIds,
    );

    return { updated: result.rowCount };
  }

  async markAllAsRead(userId: string) {
    const result = await this.db.query(
      `UPDATE notification."notifications"
       SET "status" = $1, "readAt" = NOW()
       WHERE "userId" = $2 AND "status" != $3`,
      [NotificationStatus.READ, userId, NotificationStatus.READ],
    );

    return { updated: result.rowCount };
  }

  async getAllNotifications(limit = 50, offset = 0) {
    const result = await this.db.query(
      `SELECT * FROM notification."notifications"
       ORDER BY "createdAt" DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    );

    return result.rows;
  }
}
