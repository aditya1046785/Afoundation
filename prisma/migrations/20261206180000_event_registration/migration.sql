ALTER TABLE "Event" ADD COLUMN "endDate" TIMESTAMP(3), ADD COLUMN "endTime" TEXT, ADD COLUMN "minimumDonation" DOUBLE PRECISION NOT NULL DEFAULT 1;
-- Existing events remain available in the archive; edit their end time to enable registration.
ALTER TABLE "Donation" ADD COLUMN "eventId" TEXT;
CREATE INDEX "Donation_eventId_status_idx" ON "Donation"("eventId", "status");
ALTER TABLE "Donation" ADD CONSTRAINT "Donation_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE TABLE "EventRegistration" (
  "id" TEXT NOT NULL, "eventId" TEXT NOT NULL, "name" TEXT NOT NULL,
  "email" TEXT, "phone" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EventRegistration_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "EventRegistration_eventId_email_key" ON "EventRegistration"("eventId", "email");
CREATE UNIQUE INDEX "EventRegistration_eventId_phone_key" ON "EventRegistration"("eventId", "phone");
ALTER TABLE "EventRegistration" ADD CONSTRAINT "EventRegistration_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
