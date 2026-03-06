-- Auth service initial schema (raw SQL)
CREATE SCHEMA IF NOT EXISTS auth;

SET search_path = auth, public;

-- Enum and table definitions based on former Prisma migrations

-- Roles enum (includes ADMIN, CUSTOMER, DRIVER)
CREATE TYPE "Role" AS ENUM ('ADMIN', 'CUSTOMER', 'DRIVER');

-- Users table
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'CUSTOMER',
    "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
