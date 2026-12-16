BEGIN;
LOCK TABLE "Donation" IN SHARE ROW EXCLUSIVE MODE;
CREATE UNIQUE INDEX "Donation_razorpayPaymentId_key" ON "Donation" ("razorpayPaymentId");
CREATE SEQUENCE donation_receipt_seq;
SELECT setval('donation_receipt_seq', COALESCE(MAX(substring("receiptNumber" from '^DON-[0-9]{4}-([0-9]+)$')::bigint), 0) + 1, false)
FROM "Donation";
COMMIT;
