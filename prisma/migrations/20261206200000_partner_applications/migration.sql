CREATE TABLE "PartnerApplication" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "src" TEXT NOT NULL,
  "href" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "message" TEXT,
  "mode" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "orderId" TEXT,
  "paymentId" TEXT,
  "paidAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PartnerApplication_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PartnerApplication_orderId_key" ON "PartnerApplication"("orderId");
CREATE UNIQUE INDEX "PartnerApplication_paymentId_key" ON "PartnerApplication"("paymentId");
CREATE INDEX "PartnerApplication_status_createdAt_idx" ON "PartnerApplication"("status", "createdAt");
