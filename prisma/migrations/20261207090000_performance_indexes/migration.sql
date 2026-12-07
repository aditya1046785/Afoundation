-- Indexes for dashboard date ranges, public events, and per-session chat polling.
CREATE INDEX IF NOT EXISTS "Donation_status_currency_paidAt_idx" ON "Donation"("status", "currency", "paidAt");
CREATE INDEX IF NOT EXISTS "Member_createdAt_idx" ON "Member"("createdAt");
CREATE INDEX IF NOT EXISTS "Event_isPublished_date_idx" ON "Event"("isPublished", "date");
CREATE INDEX IF NOT EXISTS "Event_isPublished_endDate_idx" ON "Event"("isPublished", "endDate");
CREATE INDEX IF NOT EXISTS "ChatMessage_sessionId_createdAt_id_idx" ON "ChatMessage"("sessionId", "createdAt", "id");
