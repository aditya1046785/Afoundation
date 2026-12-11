import assert from "node:assert/strict";
import { test } from "node:test";
import { paymentReducer } from "../src/logic/payment-flow";
import {
  buildDonatePurposeOptions,
  buildQuickDonateUrl,
  extractQuickDonorFields,
  isValidQuickDonationAmount,
  normalizeAutopayPayload,
  normalizeDonationPayload,
  QUICK_DONATION_STORAGE_KEY,
  readQuickDonationSession,
  resolveSelectedPurpose,
  writeQuickDonationSession,
} from "../src/logic/payment-payloads";
import { getQuickImpactDescription } from "../src/components/public/home/quickDonationData";

test("paymentReducer if/else transitions match state machine contract", () => {
  let state = paymentReducer({ status: "idle" }, { type: "START" });
  assert.deepEqual(state, { status: "creating" });

  state = paymentReducer(state, { type: "ORDER_CREATED", orderId: "ord_1" });
  assert.deepEqual(state, { status: "modal_open", orderId: "ord_1" });

  assert.deepEqual(paymentReducer(state, { type: "MODAL_DISMISSED" }), { status: "idle" });

  state = paymentReducer(state, { type: "PAYMENT_AUTHORIZED" });
  assert.deepEqual(state, { status: "verifying", orderId: "ord_1" });

  // Dismiss in verifying must be ignored
  assert.deepEqual(paymentReducer(state, { type: "MODAL_DISMISSED" }), { status: "verifying", orderId: "ord_1" });

  state = paymentReducer(state, { type: "VERIFIED", paymentId: "pay_1", receiptNumber: "REC-1" });
  assert.deepEqual(state, { status: "success", paymentId: "pay_1", receiptNumber: "REC-1" });

  // Dismiss in success must be ignored
  assert.deepEqual(paymentReducer(state, { type: "MODAL_DISMISSED" }), state);

  const errState = paymentReducer({ status: "verifying", orderId: "ord_1" }, { type: "FAILED", message: "Bad sig", retryable: false });
  assert.deepEqual(errState, { status: "error", message: "Bad sig", retryable: false });
  assert.deepEqual(paymentReducer(errState, { type: "START" }), { status: "creating" });
  assert.deepEqual(paymentReducer(errState, { type: "RESET" }), { status: "idle" });
});

test("normalizeDonationPayload and normalizeAutopayPayload preserve tax, referral and target fields", () => {
  const donationPayload = normalizeDonationPayload(
    {
      amount: 1000,
      donorName: " Asha ",
      donorEmail: " a@b.com ",
      donorPhone: " 99999 ",
      donorPAN: "abcde1234f",
      wants80G: true,
      purpose: "Education",
      message: " Keep going ",
      referralCode: " NF-1 ",
    },
    { campaignId: "camp_1", campaignTitle: "School Kit" },
  );
  assert.equal(donationPayload.donorPAN, "ABCDE1234F");
  assert.equal(donationPayload.referralCode, "NF-1");
  assert.equal(donationPayload.donationType, "crowdfunding");
  assert.equal(donationPayload.crowdfundingCampaignId, "camp_1");

  const eventPayload = normalizeDonationPayload(
    { amount: 500, donorName: "Asha", donorEmail: "a@b.com", donorPAN: "ABCDE1234F", wants80G: false },
    { event: { id: "ev_1", title: "Health Camp" } },
  );
  assert.equal("donorPAN" in eventPayload, false);
  assert.equal(eventPayload.eventId, "ev_1");
  assert.equal(eventPayload.purpose, "Health Camp");

  const autopayPayload = normalizeAutopayPayload({
    amount: 500,
    frequency: "MONTHLY",
    donorName: " Asha ",
    donorEmail: " a@b.com ",
    wants80G: false,
    referralCode: "NF-2",
  });
  assert.equal(autopayPayload.frequency, "MONTHLY");
  assert.equal(autopayPayload.referralCode, "NF-2");

  const purpose = resolveSelectedPurpose({ campaignTitle: "Winter Relief" });
  assert.equal(purpose, "Crowdfunding - Winter Relief");
  assert.deepEqual(buildDonatePurposeOptions(purpose, ["General"]), ["Crowdfunding - Winter Relief", "General"]);
});

test("quick donation helpers validate amount, clear PAN without 80G, and round-trip sessionStorage", (t) => {
  assert.equal(isValidQuickDonationAmount(100), true);
  assert.equal(isValidQuickDonationAmount(99), false);
  assert.equal(isValidQuickDonationAmount(150.5), false);

  const form = new FormData();
  form.set("donorName", " Rameshwar ");
  form.set("donorPhone", " 9876543210 ");
  form.set("donorEmail", " r@example.com ");
  form.set("donorPAN", "ABCDE1234F");

  assert.deepEqual(extractQuickDonorFields(form, false), {
    donorName: "Rameshwar",
    donorPhone: "9876543210",
    donorEmail: "r@example.com",
    donorPAN: "",
  });

  const donorWith80G = extractQuickDonorFields(form, true);
  assert.equal(donorWith80G.donorPAN, "ABCDE1234F");

  const store = new Map<string, string>();
  const origStorage = globalThis.sessionStorage;
  t.after(() => { (globalThis as { sessionStorage?: Storage }).sessionStorage = origStorage; });
  (globalThis as { sessionStorage?: Storage }).sessionStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => store.clear(),
    key: () => null,
    get length() { return store.size; },
  };

  writeQuickDonationSession(donorWith80G, true);
  assert.ok(store.has(QUICK_DONATION_STORAGE_KEY));
  assert.deepEqual(readQuickDonationSession(), { ...donorWith80G, wants80G: true });
  assert.equal(store.has(QUICK_DONATION_STORAGE_KEY), false);

  assert.equal(buildQuickDonateUrl("Gauseva Chara", "1100"), "/donate?purpose=Gauseva+Chara&amount=1100");
  assert.match(getQuickImpactDescription("Gauseva Chara", 1100, "1,100"), /10 cows/);
  assert.match(getQuickImpactDescription("Gauseva Chara", 750, "750"), /₹750/);
});
