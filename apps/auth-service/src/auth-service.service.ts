import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private db: DatabaseService,
    private jwtService: JwtService,
  ) {}

  async register(dto: any) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const id = uuid();

    const result = await this.db.query(
      `INSERT INTO auth.users ("id", "email", "passwordHash", "fullName", "role", "isActive")
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING "id", "email", "passwordHash", "fullName", "role", "isActive", "createdAt", "updatedAt"`,
      [
        id,
        dto.email,
        hashedPassword,
        dto.fullName,
        dto.role || 'CUSTOMER',
      ],
    );

    return result.rows[0];
  }

  async login(dto: any) {
    const result = await this.db.query(
      `SELECT "id", "email", "passwordHash", "fullName", "role", "isActive", "createdAt", "updatedAt"
       FROM auth.users
       WHERE "email" = $1
       LIMIT 1`,
      [dto.email],
    );

    const user = result.rows[0];

    if (!user) throw new Error('Invalid credentials');

    const valid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!valid) throw new Error('Invalid credentials');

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
}