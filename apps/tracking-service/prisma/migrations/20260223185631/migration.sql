-- AlterTable
ALTER TABLE "shipment_events" ADD COLUMN     "driverId" TEXT;

-- AlterTable
ALTER TABLE "shipments" ADD COLUMN     "driverId" TEXT,
ADD COLUMN     "failureReason" TEXT,
ADD COLUMN     "proofUrl" TEXT,
ADD COLUMN     "routeOrder" INTEGER;
