ALTER TABLE "Donation" ADD COLUMN "wants80G" BOOLEAN;
ALTER TABLE "AutopaySubscription" ADD COLUMN "wants80G" BOOLEAN;
CREATE INDEX "Donation_wants80G_createdAt_idx" ON "Donation"("wants80G", "createdAt");
