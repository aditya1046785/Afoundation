-- Currency is not filtered by the public feed or dashboard monthly/recent queries.
-- A separate index allows their status filter and paidAt ordering/range to align.
CREATE INDEX IF NOT EXISTS "Donation_status_paidAt_idx" ON "Donation"("status", "paidAt");
