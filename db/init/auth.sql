-- Auth service initial schema (raw SQL)
CREATE SCHEMA IF NOT EXISTS auth;

-- Roles enum (includes ADMIN, CUSTOMER, DRIVER)
CREATE TYPE auth."Role" AS ENUM ('ADMIN', 'CUSTOMER', 'DRIVER');

-- Users table
CREATE TABLE auth."users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" auth."Role" NOT NULL DEFAULT 'CUSTOMER',
    "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE UNIQUE INDEX "users_email_key" ON auth."users"("email");
