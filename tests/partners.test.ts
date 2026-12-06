import assert from "node:assert/strict";
import { test } from "node:test";
import { partnerApplicationSchema, isPartnerPayment, PARTNER_AMOUNT, parsePartners } from "../lib/partners";
const application = { name: "Example Company", href: "https://example.com", email: "team@example.com", mode: "PAID" };
test("partner applications validate contacts, websites, mode and lengths", () => {
  assert.equal(partnerApplicationSchema.safeParse(application).success, true);
  assert.equal(partnerApplicationSchema.safeParse({ ...application, mode: "REQUEST" }).success, true);
  for (const patch of [{ name: " " }, { email: "invalid" }, { href: "javascript:alert(1)" }, { href: "ftp://example.com" }, { mode: "APPROVED" }, { message: "x".repeat(2001) }]) {
    assert.equal(partnerApplicationSchema.safeParse({ ...application, ...patch }).success, false);
  }
});
test("applicants cannot set payment amount, approval status or logo URL", () => {
  const parsed = partnerApplicationSchema.parse({ ...application, amount: 1, status: "APPROVED", paymentId: "fake", src: "https://evil.example/logo.png" });
  assert.deepEqual(parsed, application);
});
test("only captured INR 1100 payments for the stored order qualify", () => {
  const payment = { order_id: "order_expected", status: "captured", amount: PARTNER_AMOUNT, currency: "INR" };
  assert.equal(isPartnerPayment(payment, "order_expected"), true);
  for (const patch of [{ order_id: "other" }, { order_id: null }, { status: "authorized" }, { status: "failed" }, { amount: 1100 }, { amount: 0 }, { currency: "USD" }]) {
    assert.equal(isPartnerPayment({ ...payment, ...patch }, "order_expected"), false);
  }
});
test("legacy manually listed companies remain supported", () => {
  const partner = { id: "e0eaa590-45a4-43ae-8c72-8a16ed4a2e21", name: "Existing partner", src: "https://example.com/logo.png", href: "https://example.com" };
  assert.deepEqual(parsePartners(JSON.stringify([partner])), [partner]);
});
