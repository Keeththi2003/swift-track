-- Notification service initial schema (raw SQL)
CREATE SCHEMA IF NOT EXISTS notification;

-- Notification type enum
CREATE TYPE notification."NotificationType" AS ENUM (
  'ORDER_CREATED',
  'ORDER_CONFIRMED',
  'ORDER_PROCESSING',
  'ORDER_DISPATCHED',
  'ORDER_IN_TRANSIT',
  'ORDER_CANCELLED',
  'ORDER_FAILED',
  'SHIPMENT_UPDATE',
  'DRIVER_ASSIGNED',
  'DELIVERY_COMPLETED',
  'DELIVERY_FAILED',
  'ROUTE_CHANGE',
  'GENERAL'
);

-- Notification status enum
CREATE TYPE notification."NotificationStatus" AS ENUM ('PENDING', 'SENT', 'READ', 'FAILED');

-- Notification channel enum
CREATE TYPE notification."NotificationChannel" AS ENUM ('IN_APP', 'EMAIL', 'SMS', 'PUSH');

-- Notifications table
CREATE TABLE notification."notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "orderId" TEXT,
    "type" notification."NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "channel" notification."NotificationChannel" NOT NULL DEFAULT 'IN_APP',
    "status" notification."NotificationStatus" NOT NULL DEFAULT 'PENDING',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX "notifications_userId_idx" ON notification."notifications"("userId");
CREATE INDEX "notifications_orderId_idx" ON notification."notifications"("orderId");
CREATE INDEX "notifications_type_idx" ON notification."notifications"("type");
CREATE INDEX "notifications_status_idx" ON notification."notifications"("status");
CREATE INDEX "notifications_createdAt_idx" ON notification."notifications"("createdAt" DESC);
