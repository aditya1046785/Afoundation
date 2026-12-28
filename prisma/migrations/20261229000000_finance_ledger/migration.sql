BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'LedgerEntryType') THEN
    CREATE TYPE "LedgerEntryType" AS ENUM ('INCOME', 'EXPENSE');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "LedgerEntry" (
  "id" TEXT NOT NULL,
  "type" "LedgerEntryType" NOT NULL,
  "entryDate" TIMESTAMP(3) NOT NULL,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "amount" DOUBLE PRECISION NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'INR',
  "reference" TEXT,
  "notes" TEXT,
  "createdByUserId" TEXT,
  "createdByName" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LedgerEntry_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "LedgerEntry_entryDate_idx" ON "LedgerEntry" ("entryDate");
CREATE INDEX IF NOT EXISTS "LedgerEntry_type_entryDate_idx" ON "LedgerEntry" ("type", "entryDate");
CREATE INDEX IF NOT EXISTS "LedgerEntry_category_idx" ON "LedgerEntry" ("category");
CREATE INDEX IF NOT EXISTS "LedgerEntry_createdByUserId_idx" ON "LedgerEntry" ("createdByUserId");

COMMIT;
