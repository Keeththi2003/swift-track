-- Tracking service initial schema (raw SQL)
CREATE SCHEMA IF NOT EXISTS tracking;

SET search_path = tracking, public;

-- Shipment stage enum (full lifecycle per assignment)
CREATE TYPE tracking."ShipmentStage" AS ENUM (
  'CREATED',            -- Shipment record created when order is confirmed
  'PICKED_UP',          -- Package picked up from warehouse (WMS confirmed)
  'IN_TRANSIT',         -- On the way to delivery address
  'OUT_FOR_DELIVERY',   -- Last mile, driver en route to customer
  'DELIVERED',          -- Successfully delivered
  'FAILED'              -- Delivery failed
);

-- Shipments table (one per order, tracks current state)
CREATE TABLE tracking."shipments" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "driverId" TEXT,
    "currentStage" tracking."ShipmentStage" NOT NULL DEFAULT 'CREATED',
    "currentLocation" TEXT,
    "currentLat" DOUBLE PRECISION,
    "currentLng" DOUBLE PRECISION,
    "pickupAddress" TEXT NOT NULL,
    "deliveryAddress" TEXT NOT NULL,
    "estimatedDelivery" TIMESTAMP(3),
    "actualDelivery" TIMESTAMP(3),
    "failureReason" TEXT,
    "proofUrl" TEXT,
    "routeOrder" INTEGER,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shipments_pkey" PRIMARY KEY ("id")
);

-- Shipment events table (audit log of every stage change)
CREATE TABLE tracking."shipment_events" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "driverId" TEXT,
    "stage" tracking."ShipmentStage" NOT NULL,
    "location" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "notes" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shipment_events_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "shipments_orderId_key" ON tracking."shipments"("orderId");
CREATE INDEX "shipments_driverId_idx" ON tracking."shipments"("driverId");
CREATE INDEX "shipments_currentStage_idx" ON tracking."shipments"("currentStage");
CREATE INDEX "shipment_events_shipmentId_idx" ON tracking."shipment_events"("shipmentId");

-- Foreign key
ALTER TABLE tracking."shipment_events" ADD CONSTRAINT "shipment_events_shipmentId_fkey"
  FOREIGN KEY ("shipmentId") REFERENCES tracking."shipments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
