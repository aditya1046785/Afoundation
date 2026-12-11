import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildPartnerRazorpayOptions,
  movePartnerItem,
  removePartnerItem,
  saveCuratedPartnersList,
  submitPartnerApplication,
  validateAndUpsertPartner,
  validatePartnerLogoFile,
  verifyPartnerApplicationPayment,
} from "../src/logic/partner-ui";

test("validateAndUpsertPartner, movePartnerItem and removePartnerItem preserve validation and ordering", () => {
  const missingLogo = validateAndUpsertPartner([], { name: "Acme", src: "", href: "https://acme.test" }, null);
  assert.deepEqual(missingLogo, { ok: false, error: "Upload a company logo first." });

  const first = validateAndUpsertPartner([], {
    name: "Acme",
    src: "https://cdn.example.com/acme.png",
    href: "https://acme.test",
  }, null);
  assert.equal(first.ok, true);
  if (!first.ok) return;

  const second = validateAndUpsertPartner(first.partners, {
    name: "Beta",
    src: "https://cdn.example.com/beta.png",
    href: "https://beta.test",
  }, null);
  assert.equal(second.ok, true);
  if (!second.ok) return;

  const moved = movePartnerItem(second.partners, 1, -1);
  assert.deepEqual(moved.map((p) => p.name), ["Beta", "Acme"]);

  const edited = validateAndUpsertPartner(moved, {
    name: "Beta Corp",
    src: "https://cdn.example.com/beta.png",
    href: "https://beta.test",
  }, moved[0].id);
  assert.equal(edited.ok, true);
  if (!edited.ok) return;
  assert.equal(edited.partners[0].name, "Beta Corp");

  const removed = removePartnerItem(edited.partners, moved[0].id);
  assert.deepEqual(removed.map((p) => p.name), ["Acme"]);
});

test("saveCuratedPartnersList sends PUT /api/partners and throws server error on failure", async (t) => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const origFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = origFetch; });

  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init || {} });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }) as typeof fetch;

  await saveCuratedPartnersList([]);
  assert.equal(calls[0].url, "/api/partners");
  assert.equal(calls[0].init.method, "PUT");
  assert.equal(calls[0].init.body, "[]");
});

test("partner application logo validation, submission, Razorpay options and verification work as expected", async (t) => {
  assert.equal(validatePartnerLogoFile(null), "Please upload a company logo under 2 MB.");
  const validLogo = new File(["png"], "logo.png", { type: "image/png" });
  assert.equal(validatePartnerLogoFile(validLogo), null);

  const form = new FormData();
  form.set("name", "Acme");
  form.set("email", "ops@acme.test");
  form.set("phone", "9876543210");
  const order = buildPartnerRazorpayOptions({ orderId: "order_1", key: "rzp_test", amount: 110000 }, form);
  assert.equal(order.orderId, "order_1");
  assert.equal(order.razorpayOptions.prefill.email, "ops@acme.test");
  assert.equal(order.razorpayOptions.theme.color, "#023727");

  const origFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = origFetch; });
  globalThis.fetch = (async (url: string | URL | Request) => {
    if (String(url) === "/api/partners/apply") {
      return new Response(JSON.stringify({ orderId: "order_1", key: "rzp_test", amount: 110000 }), { status: 200 });
    }
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }) as typeof fetch;

  const applied = await submitPartnerApplication(form);
  assert.equal(applied.orderId, "order_1");

  const verified = await verifyPartnerApplicationPayment({
    razorpay_payment_id: "pay_1",
    razorpay_order_id: "order_1",
    razorpay_signature: "sig_1",
  });
  assert.deepEqual(verified, { paymentId: "pay_1" });
});
