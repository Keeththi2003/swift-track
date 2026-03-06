import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from './database.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private db: DatabaseService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    // Check if email already exists
    const existing = await this.db.query(
      `SELECT "id" FROM auth.users WHERE "email" = $1 LIMIT 1`,
      [dto.email],
    );

    if (existing.rows.length > 0) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const id = uuid();
    const role = dto.role || 'CUSTOMER';

    const result = await this.db.query(
      `INSERT INTO auth.users ("id", "email", "passwordHash", "fullName", "role", "isActive", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, TRUE, NOW())
       RETURNING "id", "email", "fullName", "role", "isActive", "createdAt", "updatedAt"`,
      [id, dto.email, hashedPassword, dto.fullName, role],
    );

    const user = result.rows[0];

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  async login(dto: LoginDto) {
    const result = await this.db.query(
      `SELECT "id", "email", "passwordHash", "fullName", "role", "isActive"
       FROM auth.users
       WHERE "email" = $1
       LIMIT 1`,
      [dto.email],
    );

    const user = result.rows[0];

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  async getProfile(userId: string) {
    const result = await this.db.query(
      `SELECT "id", "email", "fullName", "role", "isActive", "createdAt", "updatedAt"
       FROM auth.users
       WHERE "id" = $1
       LIMIT 1`,
      [userId],
    );

    const user = result.rows[0];

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getAllUsers() {
    const result = await this.db.query(
      `SELECT "id", "email", "fullName", "role", "isActive", "createdAt", "updatedAt"
       FROM auth.users
       ORDER BY "createdAt" DESC`,
    );

    return result.rows;
  }

  async getUsersByRole(role: string) {
    const result = await this.db.query(
      `SELECT "id", "email", "fullName", "role", "isActive", "createdAt", "updatedAt"
       FROM auth.users
       WHERE "role" = $1
       ORDER BY "createdAt" DESC`,
      [role],
    );

    return result.rows;
  }
}