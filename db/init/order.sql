-- Order service initial schema (raw SQL)
CREATE SCHEMA IF NOT EXISTS "order";

SET search_path = "order", public;

-- Order status enum (full lifecycle)
CREATE TYPE "order"."OrderStatus" AS ENUM (
  'PENDING',       -- Just created, waiting for saga confirmation
  'CONFIRMED',     -- Saga succeeded (CMS + WMS + ROS all OK)
  'PROCESSING',    -- Warehouse is preparing the package (WMS)
  'DISPATCHED',    -- Picked up by driver, left warehouse
  'IN_TRANSIT',    -- On the way to delivery address
  'DELIVERED',     -- Successfully delivered
  'CANCELLED',     -- Cancelled by customer or admin
  'FAILED'         -- Saga or delivery failed
);

-- Orders table
CREATE TABLE "order"."orders" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "status" "order"."OrderStatus" NOT NULL DEFAULT 'PENDING',
    "pickupAddress" TEXT NOT NULL,
    "deliveryAddress" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "referenceCode" TEXT NOT NULL,
    "notes" TEXT,
    "weight" DOUBLE PRECISION,
    "scheduledPickup" TIMESTAMP(3),
    "estimatedDelivery" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- Order items table
CREATE TABLE "order"."order_items" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "productName" TEXT,
    "quantity" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "weight" DOUBLE PRECISION,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "orders_referenceCode_key" ON "order"."orders"("referenceCode");
CREATE INDEX "orders_customerId_idx" ON "order"."orders"("customerId");
CREATE INDEX "orders_status_idx" ON "order"."orders"("status");
CREATE INDEX "order_items_orderId_idx" ON "order"."order_items"("orderId");

-- Foreign key
ALTER TABLE "order"."order_items" ADD CONSTRAINT "order_items_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "order"."orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
