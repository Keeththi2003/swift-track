import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { v4 as uuid } from 'uuid';
import { DatabaseService } from './database.service';
import { DriverStatus, AssignmentStatus } from './driver.enums';
import {
  RegisterDriverDto,
  UpdateDriverStatusDto,
  UpdateDriverLocationDto,
  AssignDriverDto,
  UpdateAssignmentStatusDto,
} from './dto/driver.dto';

@Injectable()
export class DriverService {
  private readonly logger = new Logger(DriverService.name);

  constructor(
    private db: DatabaseService,
    @Inject('KAFKA_SERVICE') private kafkaClient: ClientKafka,
  ) {}

  // ─── REGISTER DRIVER PROFILE ───

  async registerDriver(dto: RegisterDriverDto) {
    // Check if driver profile already exists for this userId
    const existing = await this.db.query(
      `SELECT "id" FROM driver."drivers" WHERE "userId" = $1 LIMIT 1`,
      [dto.userId],
    );

    if (existing.rows.length > 0) {
      throw new ConflictException('Driver profile already exists for this user');
    }

    const id = uuid();

    const result = await this.db.query(
      `INSERT INTO driver."drivers"
       ("id", "userId", "fullName", "phone", "vehicleNumber", "vehicleType", "licenseNumber", "status", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       RETURNING *`,
      [
        id,
        dto.userId,
        dto.fullName,
        dto.phone,
        dto.vehicleNumber,
        dto.vehicleType || 'VAN',
        dto.licenseNumber || null,
        DriverStatus.OFFLINE,
      ],
    );

    this.logger.log(`Driver registered: ${id} (user: ${dto.userId})`);
    return result.rows[0];
  }

  // ─── GET DRIVER BY ID ───

  async getDriverById(id: string) {
    const result = await this.db.query(
      `SELECT * FROM driver."drivers" WHERE "id" = $1 LIMIT 1`,
      [id],
    );

    if (!result.rows[0]) {
      throw new NotFoundException(`Driver ${id} not found`);
    }

    return result.rows[0];
  }

  // ─── GET DRIVER BY USER ID (for driver app login) ───

  async getDriverByUserId(userId: string) {
    const result = await this.db.query(
      `SELECT * FROM driver."drivers" WHERE "userId" = $1 LIMIT 1`,
      [userId],
    );

    if (!result.rows[0]) {
      throw new NotFoundException(`No driver profile for user ${userId}`);
    }

    return result.rows[0];
  }

  // ─── GET ALL DRIVERS ───

  async getAllDrivers(status?: string) {
    let query = `SELECT * FROM driver."drivers"`;
    const params: any[] = [];

    if (status) {
      query += ` WHERE "status" = $1`;
      params.push(status);
    }

    query += ` ORDER BY "createdAt" DESC`;

    const result = await this.db.query(query, params);
    return result.rows;
  }

  // ─── GET AVAILABLE DRIVERS ───

  async getAvailableDrivers() {
    const result = await this.db.query(
      `SELECT * FROM driver."drivers"
       WHERE "status" = $1
       ORDER BY "updatedAt" ASC`,
      [DriverStatus.AVAILABLE],
    );

    return result.rows;
  }

  // ─── UPDATE DRIVER STATUS ───

  async updateDriverStatus(driverId: string, dto: UpdateDriverStatusDto) {
    await this.findDriverOrThrow(driverId);

    const result = await this.db.query(
      `UPDATE driver."drivers"
       SET "status" = $2, "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [driverId, dto.status],
    );

    this.logger.log(`Driver ${driverId} status → ${dto.status}`);
    return result.rows[0];
  }

  // ─── UPDATE DRIVER LOCATION (GPS from driver app) ───

  async updateDriverLocation(driverId: string, dto: UpdateDriverLocationDto) {
    await this.findDriverOrThrow(driverId);

    const result = await this.db.query(
      `UPDATE driver."drivers"
       SET "currentLocation" = $2, "currentLat" = $3, "currentLng" = $4, "updatedAt" = NOW()
       WHERE "id" = $1
       RETURNING *`,
      [driverId, dto.location, dto.lat || null, dto.lng || null],
    );

    return result.rows[0];
  }

  // ─── ASSIGN DRIVER TO ORDER ───

  async assignDriver(dto: AssignDriverDto) {
    const driver = await this.findDriverOrThrow(dto.driverId);

    if (driver.status !== DriverStatus.AVAILABLE) {
      throw new BadRequestException(
        `Driver ${dto.driverId} is not available (current: ${driver.status})`,
      );
    }

    const id = uuid();

    const result = await this.db.query(
      `INSERT INTO driver."assignments"
       ("id", "orderId", "driverId", "status", "pickupAddress", "deliveryAddress", "contactName", "contactPhone", "notes")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        id,
        dto.orderId,
        dto.driverId,
        AssignmentStatus.ASSIGNED,
        dto.pickupAddress || null,
        dto.deliveryAddress || null,
        dto.contactName || null,
        dto.contactPhone || null,
        dto.notes || null,
      ],
    );

    // Set driver to BUSY
    await this.db.query(
      `UPDATE driver."drivers" SET "status" = $2, "updatedAt" = NOW() WHERE "id" = $1`,
      [dto.driverId, DriverStatus.BUSY],
    );

    // Emit Kafka event for tracking-service to pick up
    this.kafkaClient.emit('driver.assigned', {
      eventId: uuid(),
      eventType: 'driver.assigned',
      aggregateId: id,
      timestamp: new Date().toISOString(),
      payload: {
        assignmentId: id,
        orderId: dto.orderId,
        driverId: dto.driverId,
        driverUserId: driver.userId,
        driverName: driver.fullName,
        vehicleNumber: driver.vehicleNumber,
        customerId: dto.customerId,
      },
    });

    this.logger.log(`Driver ${dto.driverId} assigned to order ${dto.orderId}`);
    return result.rows[0];
  }

  // ─── GET ASSIGNMENTS FOR DRIVER (driver app) ───

  async getDriverAssignments(driverId: string, status?: string) {
    let query = `SELECT * FROM driver."assignments" WHERE "driverId" = $1`;
    const params: any[] = [driverId];

    if (status) {
      query += ` AND "status" = $2`;
      params.push(status);
    }

    query += ` ORDER BY "assignedAt" DESC`;

    const result = await this.db.query(query, params);
    return result.rows;
  }

  // ─── GET ACTIVE ASSIGNMENTS FOR DRIVER ───

  async getActiveAssignments(driverId: string) {
    const result = await this.db.query(
      `SELECT * FROM driver."assignments"
       WHERE "driverId" = $1 AND "status" NOT IN ('COMPLETED', 'FAILED')
       ORDER BY "assignedAt" DESC`,
      [driverId],
    );

    return result.rows;
  }

  // ─── GET ASSIGNMENT BY ID ───

  async getAssignmentById(id: string) {
    const result = await this.db.query(
      `SELECT * FROM driver."assignments" WHERE "id" = $1 LIMIT 1`,
      [id],
    );

    if (!result.rows[0]) {
      throw new NotFoundException(`Assignment ${id} not found`);
    }

    return result.rows[0];
  }

  // ─── GET ASSIGNMENT BY ORDER ID ───

  async getAssignmentByOrderId(orderId: string) {
    const result = await this.db.query(
      `SELECT * FROM driver."assignments" WHERE "orderId" = $1 ORDER BY "assignedAt" DESC LIMIT 1`,
      [orderId],
    );

    return result.rows[0] || null;
  }

  // ─── RELEASE DRIVER (set back to AVAILABLE) ───

  async releaseDriver(orderId: string, status: AssignmentStatus) {
    const assignment = await this.getAssignmentByOrderId(orderId);
    if (!assignment) {
      this.logger.warn(`No assignment found for order ${orderId}, skipping driver release`);
      return;
    }

    // Update assignment status
    const updates: string[] = [`"status" = $2`, `"completedAt" = NOW()`];
    await this.db.query(
      `UPDATE driver."assignments" SET ${updates.join(', ')} WHERE "id" = $1`,
      [assignment.id, status],
    );

    // Set driver back to AVAILABLE
    await this.db.query(
      `UPDATE driver."drivers" SET "status" = $2, "updatedAt" = NOW() WHERE "id" = $1`,
      [assignment.driverId, DriverStatus.AVAILABLE],
    );

    this.logger.log(`Driver ${assignment.driverId} released (${status}) for order ${orderId}`);
  }

  // ─── UPDATE ASSIGNMENT STATUS ───

  async updateAssignmentStatus(
    assignmentId: string,
    dto: UpdateAssignmentStatusDto,
  ) {
    const assignment = await this.getAssignmentById(assignmentId);

    this.validateAssignmentTransition(assignment.status, dto.status);

    const updates: string[] = [`"status" = $2`];
    const params: any[] = [assignmentId, dto.status];

    if (dto.status === AssignmentStatus.ACCEPTED) {
      updates.push(`"acceptedAt" = NOW()`);
    } else if (dto.status === AssignmentStatus.PICKED_UP) {
      updates.push(`"pickedUpAt" = NOW()`);
    } else if (
      dto.status === AssignmentStatus.COMPLETED ||
      dto.status === AssignmentStatus.FAILED
    ) {
      updates.push(`"completedAt" = NOW()`);
    }

    const result = await this.db.query(
      `UPDATE driver."assignments"
       SET ${updates.join(', ')}
       WHERE "id" = $1
       RETURNING *`,
      params,
    );

    // If completed or failed, set driver back to AVAILABLE
    if (
      dto.status === AssignmentStatus.COMPLETED ||
      dto.status === AssignmentStatus.FAILED
    ) {
      await this.db.query(
        `UPDATE driver."drivers" SET "status" = $2, "updatedAt" = NOW() WHERE "id" = $1`,
        [assignment.driverId, DriverStatus.AVAILABLE],
      );
    }

    // Emit events for other services
    if (dto.status === AssignmentStatus.PICKED_UP) {
      this.kafkaClient.emit('order.dispatched', {
        eventId: uuid(),
        eventType: 'order.dispatched',
        aggregateId: assignment.orderId,
        timestamp: new Date().toISOString(),
        payload: {
          orderId: assignment.orderId,
          driverId: assignment.driverId,
          assignmentId,
        },
      });
    }

    if (dto.status === AssignmentStatus.IN_PROGRESS) {
      this.kafkaClient.emit('order.in_transit', {
        eventId: uuid(),
        eventType: 'order.in_transit',
        aggregateId: assignment.orderId,
        timestamp: new Date().toISOString(),
        payload: {
          orderId: assignment.orderId,
          driverId: assignment.driverId,
          assignmentId,
        },
      });
    }

    if (dto.status === AssignmentStatus.COMPLETED) {
      this.kafkaClient.emit('delivery.completed', {
        eventId: uuid(),
        eventType: 'delivery.completed',
        aggregateId: assignment.orderId,
        timestamp: new Date().toISOString(),
        payload: {
          orderId: assignment.orderId,
          driverId: assignment.driverId,
          assignmentId,
          deliveredAt: new Date().toISOString(),
        },
      });
    }

    if (dto.status === AssignmentStatus.FAILED) {
      this.kafkaClient.emit('delivery.failed', {
        eventId: uuid(),
        eventType: 'delivery.failed',
        aggregateId: assignment.orderId,
        timestamp: new Date().toISOString(),
        payload: {
          orderId: assignment.orderId,
          driverId: assignment.driverId,
          assignmentId,
          failureReason: 'Delivery failed',
        },
      });
    }

    this.logger.log(
      `Assignment ${assignmentId} status: ${assignment.status} → ${dto.status}`,
    );
    return result.rows[0];
  }

  // ─── PRIVATE HELPERS ───

  private async findDriverOrThrow(id: string) {
    const result = await this.db.query(
      `SELECT * FROM driver."drivers" WHERE "id" = $1 LIMIT 1`,
      [id],
    );

    if (!result.rows[0]) {
      throw new NotFoundException(`Driver ${id} not found`);
    }

    return result.rows[0];
  }

  private validateAssignmentTransition(current: string, next: string) {
    const validTransitions: Record<string, string[]> = {
      [AssignmentStatus.ASSIGNED]: [
        AssignmentStatus.ACCEPTED,
        AssignmentStatus.FAILED,
      ],
      [AssignmentStatus.ACCEPTED]: [
        AssignmentStatus.PICKED_UP,
        AssignmentStatus.FAILED,
      ],
      [AssignmentStatus.PICKED_UP]: [
        AssignmentStatus.IN_PROGRESS,
        AssignmentStatus.FAILED,
      ],
      [AssignmentStatus.IN_PROGRESS]: [
        AssignmentStatus.COMPLETED,
        AssignmentStatus.FAILED,
      ],
    };

    const allowed = validTransitions[current];
    if (!allowed || !allowed.includes(next)) {
      throw new BadRequestException(
        `Invalid assignment transition: ${current} → ${next}`,
      );
    }
  }
}
