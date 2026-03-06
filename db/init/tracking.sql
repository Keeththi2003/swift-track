-- Tracking service initial schema (raw SQL)
CREATE SCHEMA IF NOT EXISTS tracking;

SET search_path = tracking, public;

-- Enum and table definitions based on former Prisma migrations

-- Shipment stage enum
CREATE TYPE "ShipmentStage" AS ENUM ('CREATED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED');

-- Shipments table (final shape after driver/failure fields)
CREATE TABLE "shipments" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "driverId" TEXT,
    "currentStage" "ShipmentStage" NOT NULL DEFAULT 'CREATED',
    "location" TEXT,
    "failureReason" TEXT,
    "proofUrl" TEXT,
    "routeOrder" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shipments_pkey" PRIMARY KEY ("id")
);

-- Shipment events table (final shape after driverId column)
CREATE TABLE "shipment_events" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "driverId" TEXT,
    "stage" "ShipmentStage" NOT NULL,
    "location" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shipment_events_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "shipments_orderId_key" ON "shipments"("orderId");
CREATE INDEX "shipment_events_shipmentId_idx" ON "shipment_events"("shipmentId");

-- Foreign key
ALTER TABLE "shipment_events" ADD CONSTRAINT "shipment_events_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "shipments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
