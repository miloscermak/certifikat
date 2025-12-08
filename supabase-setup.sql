-- =============================================
-- Dárkový Certifikát - Database Setup
-- Run this in Supabase SQL Editor
-- =============================================

-- Create enum type for certificate types
CREATE TYPE "CertificateType" AS ENUM ('event', 'credit');

-- Create events table
CREATE TABLE "events" (
    "id" VARCHAR(6) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "date" DATE NOT NULL,
    "time" VARCHAR(10),
    "location" VARCHAR(255),
    "description" TEXT,
    "price" INTEGER,
    "capacity" INTEGER,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- Create certificates table
CREATE TABLE "certificates" (
    "id" VARCHAR(6) NOT NULL,
    "type" "CertificateType" NOT NULL,
    "recipient_name" VARCHAR(255) NOT NULL,
    "giver_name" VARCHAR(255),
    "message" TEXT,
    "event_id" VARCHAR(6),
    "event_name" VARCHAR(255),
    "event_date" DATE,
    "event_time" VARCHAR(10),
    "event_location" VARCHAR(255),
    "credit_amount" INTEGER,
    "discount_code" VARCHAR(5),
    "used" BOOLEAN NOT NULL DEFAULT false,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);

-- Create reservations table
CREATE TABLE "reservations" (
    "id" SERIAL NOT NULL,
    "certificate_id" VARCHAR(6) NOT NULL,
    "event_id" VARCHAR(6) NOT NULL,
    "attendee_email" VARCHAR(255) NOT NULL,
    "attendee_phone" VARCHAR(20),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reservations_pkey" PRIMARY KEY ("id")
);

-- Create unique index for discount codes
CREATE UNIQUE INDEX "certificates_discount_code_key" ON "certificates"("discount_code");

-- Add foreign key constraints
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_event_id_fkey"
    FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "reservations" ADD CONSTRAINT "reservations_certificate_id_fkey"
    FOREIGN KEY ("certificate_id") REFERENCES "certificates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "reservations" ADD CONSTRAINT "reservations_event_id_fkey"
    FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_certificates_updated_at
    BEFORE UPDATE ON "certificates"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- Done! Your database is ready.
-- =============================================
