-- CreateEnum
CREATE TYPE "GiftKind" AS ENUM ('workshop', 'consultation');

-- CreateTable
CREATE TABLE "certificates" (
    "id" VARCHAR(5) NOT NULL,
    "nazev" VARCHAR(255) NOT NULL,
    "jmeno" VARCHAR(255) NOT NULL,
    "zprava" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GiftOrder" (
    "id" UUID NOT NULL,
    "token" VARCHAR(48) NOT NULL,
    "buyerEmail" VARCHAR(254) NOT NULL,
    "recipient" VARCHAR(70) NOT NULL,
    "giver" VARCHAR(70) NOT NULL,
    "dedication" VARCHAR(240) NOT NULL,
    "amount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paidAt" TIMESTAMP(3),
    "checkoutId" TEXT,
    "sentAt" TIMESTAMP(3),

    CONSTRAINT "GiftOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GiftSlot" (
    "id" UUID NOT NULL,
    "kind" "GiftKind" NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "duration" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL,
    "details" VARCHAR(300) NOT NULL,
    "meetingUrl" VARCHAR(500),
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "GiftSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GiftBooking" (
    "orderId" UUID NOT NULL,
    "slotId" UUID NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "name" VARCHAR(70) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),

    CONSTRAINT "GiftBooking_pkey" PRIMARY KEY ("orderId")
);

-- CreateIndex
CREATE UNIQUE INDEX "GiftOrder_token_key" ON "GiftOrder"("token");

-- CreateIndex
CREATE UNIQUE INDEX "GiftOrder_checkoutId_key" ON "GiftOrder"("checkoutId");

-- CreateIndex
CREATE INDEX "GiftSlot_active_startsAt_idx" ON "GiftSlot"("active", "startsAt");

-- CreateIndex
CREATE INDEX "GiftBooking_slotId_idx" ON "GiftBooking"("slotId");

-- AddForeignKey
ALTER TABLE "GiftBooking" ADD CONSTRAINT "GiftBooking_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "GiftOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GiftBooking" ADD CONSTRAINT "GiftBooking_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "GiftSlot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
