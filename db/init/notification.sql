-- Notification service initial schema (raw SQL)
CREATE SCHEMA IF NOT EXISTS notification;

SET search_path = notification, public;

-- Enum and table definitions based on former Prisma migrations

-- Notification type enum (includes delivery-related types)
CREATE TYPE "NotificationType" AS ENUM (
  'ORDER_CREATED',
  'ORDER_CONFIRMED',
  'ORDER_FAILED',
  'SHIPMENT_UPDATE',
  'DELIVERY_COMPLETED',
  'DELIVERY_FAILED'
);

-- Notification status enum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- Notifications table
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "message" TEXT NOT NULL,
    "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX "notifications_userId_idx" ON "notifications"("userId");
