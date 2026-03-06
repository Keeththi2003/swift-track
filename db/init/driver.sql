-- Driver service initial schema (raw SQL)
CREATE SCHEMA IF NOT EXISTS driver;




























}  }    await this.pool.end();  async onModuleDestroy() {  }    return this.pool.connect();  async getClient(): Promise<PoolClient> {  }    return this.pool.query<T>(text, params);  query<T = any>(text: string, params?: any[]): Promise<QueryResult<T>> {  }    this.pool = new Pool({ connectionString });    }      throw new Error('DRIVER_DATABASE_URL is not set');    if (!connectionString) {    const connectionString = process.env.DRIVER_DATABASE_URL;  constructor() {  private readonly pool: Pool;export class DatabaseService implements OnModuleDestroy {@Injectable()
-- Driver status enum
CREATE TYPE driver."DriverStatus" AS ENUM ('AVAILABLE', 'BUSY', 'OFFLINE');

-- Assignment status enum
CREATE TYPE driver."AssignmentStatus" AS ENUM ('ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'IN_PROGRESS', 'COMPLETED', 'FAILED');

-- Drivers table (profile for users with DRIVER role)
CREATE TABLE driver."drivers" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "vehicleNumber" TEXT NOT NULL,
    "vehicleType" TEXT DEFAULT 'VAN',
    "licenseNumber" TEXT,
    "status" driver."DriverStatus" NOT NULL DEFAULT 'OFFLINE',
    "currentLat" DOUBLE PRECISION,
    "currentLng" DOUBLE PRECISION,
    "currentLocation" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "drivers_pkey" PRIMARY KEY ("id")
);

-- Assignments table (links driver to order delivery)
CREATE TABLE driver."assignments" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "status" driver."AssignmentStatus" NOT NULL DEFAULT 'ASSIGNED',
    "pickupAddress" TEXT,
    "deliveryAddress" TEXT,
    "contactName" TEXT,
    "contactPhone" TEXT,
    "notes" TEXT,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acceptedAt" TIMESTAMP(3),
    "pickedUpAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "assignments_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "drivers_userId_key" ON driver."drivers"("userId");
CREATE INDEX "drivers_status_idx" ON driver."drivers"("status");
CREATE INDEX "assignments_driverId_idx" ON driver."assignments"("driverId");
CREATE INDEX "assignments_orderId_idx" ON driver."assignments"("orderId");
CREATE INDEX "assignments_status_idx" ON driver."assignments"("status");

-- Foreign key
ALTER TABLE driver."assignments" ADD CONSTRAINT "assignments_driverId_fkey"
  FOREIGN KEY ("driverId") REFERENCES driver."drivers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
