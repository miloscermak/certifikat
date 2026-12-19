BEGIN;

ALTER TABLE "GiftOrder"
  ADD COLUMN "personalizationToken" VARCHAR(48),
  ADD COLUMN "personalizedAt" TIMESTAMP(3),
  ADD COLUMN "experience" "GiftKind",
  ADD COLUMN "subtotalAmount" INTEGER,
  ADD COLUMN "chargedAmount" INTEGER,
  ADD COLUMN "promotionCode" VARCHAR(64);

CREATE UNIQUE INDEX "GiftOrder_personalizationToken_key" ON "GiftOrder"("personalizationToken");

COMMIT;
