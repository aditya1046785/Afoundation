import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

type PartnerMocksOptions = {
  role?: string | null;
  blocked?: boolean;
  app?: Record<string, unknown> | null;
  updateCount?: number;
  payment?: Record<string, unknown>;
};

function setup(options: PartnerMocksOptions = {}) {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    partnerApplication: {
      create: async (args: unknown) => { calls.push({ name: "app.create", args }); return { id: "app1", mode: (args as { data: { mode: string } }).data.mode }; },
      update: async (args: unknown) => { calls.push({ name: "app.update", args }); return { id: "app1" }; },
      findUnique: async (args: unknown) => { calls.push({ name: "app.findUnique", args }); return "app" in options ? options.app : { id: "app1", mode: "PAID", orderId: "order_1" }; },
      updateMany: async (args: unknown) => { calls.push({ name: "app.updateMany", args }); return { count: options.updateCount ?? 1 }; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (options.role === null ? null : { user: { id: "u1", role: options.role || "ADMIN" } }) },
    "next/cache": { revalidatePath: (path: string) => calls.push({ name: "revalidatePath", args: path }) },
    "@/lib/site-settings": { updateSiteSetting: async (key: string, value: string) => calls.push({ name: "updateSiteSetting", args: { key, value } }) },
    "@/lib/security": {
      getClientIpAddress: async () => "1.2.3.4",
      checkRegistrationRateLimit: async () => ({ blocked: Boolean(options.blocked) }),
      recordRegistrationAttempt: async (args: unknown) => calls.push({ name: "recordAttempt", args }),
    },
    cloudinary: {
      v2: {
        config: (args: unknown) => calls.push({ name: "cloudinary.config", args }),
        uploader: { upload: async () => { calls.push({ name: "cloudinary.upload" }); return { secure_url: "https://cdn.example/logo.png" }; } },
      },
    },
    "@/lib/razorpay": {
      __esModule: true,
      default: {
        orders: { create: async (args: unknown) => { calls.push({ name: "razorpay.order", args }); return { id: "order_1" }; } },
        payments: { fetch: async (id: string) => { calls.push({ name: "razorpay.fetch", args: id }); return options.payment || { order_id: "order_1", status: "captured", amount: 110000, currency: "INR" }; } },
      },
    },
  };
  return { calls, mocks };
}

function makeForm(mode: "REQUEST" | "PAID", size = 100) {
  const form = new FormData();
  form.set("name", "Acme Co");
  form.set("href", "https://acme.example");
  form.set("email", "team@acme.example");
  form.set("mode", mode);
  form.set("logo", new File([new Uint8Array(size)], "logo.png", { type: "image/png" }));
  return form;
}

test("PUT /api/partners enforces admin auth, validates schema, saves setting and invalidates", async () => {
  const forbidden = loadMemberRoute("src/app/api/partners/route.ts", setup({ role: "MEMBER" }).mocks) as unknown as { PUT: (req: NextRequest) => Promise<Response> };
  assert.equal((await forbidden.PUT(new NextRequest("http://localhost/api/partners", { method: "PUT", body: "[]" }))).status, 403);

  const { calls, mocks } = setup();
  const route = loadMemberRoute("src/app/api/partners/route.ts", mocks) as unknown as { PUT: (req: NextRequest) => Promise<Response> };
  const bad = await route.PUT(new NextRequest("http://localhost/api/partners", { method: "PUT", body: JSON.stringify([{ id: "bad" }]) }));
  assert.equal(bad.status, 400);

  const partner = [{ id: "e0eaa590-45a4-43ae-8c72-8a16ed4a2e21", name: "Acme", src: "https://acme.example/a.png", href: "https://acme.example" }];
  const ok = await route.PUT(new NextRequest("http://localhost/api/partners", { method: "PUT", body: JSON.stringify(partner) }));
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { success: true });
  assert.deepEqual(calls, [
    { name: "updateSiteSetting", args: { key: "homepage_partners", value: JSON.stringify(partner) } },
    { name: "revalidatePath", args: "/" },
    { name: "revalidatePath", args: "/admin/partners" },
  ]);
});

test("POST /api/partners/apply checks limits, uploads logo and creates PAID order only when configured", async () => {
  const blocked = setup({ blocked: true });
  const blockedRoute = loadMemberRoute("src/app/api/partners/apply/route.ts", blocked.mocks);
  const res429 = await blockedRoute.POST(new NextRequest("http://localhost/api/partners/apply", { method: "POST", body: makeForm("REQUEST") }));
  assert.equal(res429.status, 429);

  const prevId = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;
  try {
    const unavailRoute = loadMemberRoute("src/app/api/partners/apply/route.ts", setup().mocks);
    const res503 = await unavailRoute.POST(new NextRequest("http://localhost/api/partners/apply", { method: "POST", body: makeForm("PAID") }));
    assert.equal(res503.status, 503);

    process.env.RAZORPAY_KEY_ID = "rzp_test";
    process.env.RAZORPAY_KEY_SECRET = "rzp_secret";
    const paid = setup();
    const paidRoute = loadMemberRoute("src/app/api/partners/apply/route.ts", paid.mocks);
    const res200 = await paidRoute.POST(new NextRequest("http://localhost/api/partners/apply", { method: "POST", body: makeForm("PAID") }));
    assert.equal(res200.status, 200);
    assert.deepEqual(await res200.json(), { success: true, orderId: "order_1", key: "rzp_test", amount: 110000 });
    assert.deepEqual(paid.calls.map((c) => c.name), ["recordAttempt", "cloudinary.config", "cloudinary.upload", "app.create", "razorpay.order", "app.update"]);
  } finally {
    process.env.RAZORPAY_KEY_ID = prevId;
    process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test("POST /api/partners/verify validates signature and uses confirmPartnerPayment", async () => {
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_SECRET = "rzp_secret";
  try {
    const sig = createHmac("sha256", "rzp_secret").update("order_1|pay_1").digest("hex");
    const badSig = await loadMemberRoute("src/app/api/partners/verify/route.ts", setup().mocks).POST(
      new NextRequest("http://localhost/api/partners/verify", { method: "POST", body: JSON.stringify({ razorpay_order_id: "order_1", razorpay_payment_id: "pay_1", razorpay_signature: "0".repeat(64) }) }),
    );
    assert.equal(badSig.status, 400);

    const uncaptured = await loadMemberRoute("src/app/api/partners/verify/route.ts", setup({ payment: { order_id: "order_1", status: "authorized", amount: 110000, currency: "INR" } }).mocks).POST(
      new NextRequest("http://localhost/api/partners/verify", { method: "POST", body: JSON.stringify({ razorpay_order_id: "order_1", razorpay_payment_id: "pay_1", razorpay_signature: sig }) }),
    );
    assert.equal(uncaptured.status, 409);

    const okState = setup();
    const ok = await loadMemberRoute("src/app/api/partners/verify/route.ts", okState.mocks).POST(
      new NextRequest("http://localhost/api/partners/verify", { method: "POST", body: JSON.stringify({ razorpay_order_id: "order_1", razorpay_payment_id: "pay_1", razorpay_signature: sig }) }),
    );
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { success: true });
    assert.deepEqual(okState.calls.map((c) => c.name), ["app.findUnique", "razorpay.fetch", "app.findUnique", "app.updateMany", "revalidatePath", "revalidatePath"]);
  } finally {
    process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test("PATCH /api/partners/applications/[id] enforces status transitions and invalidates", async () => {
  const stale = setup({ updateCount: 0 });
  const staleRoute = loadMemberRoute("src/app/api/partners/applications/[id]/route.ts", stale.mocks) as unknown as {
    PATCH: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const res409 = await staleRoute.PATCH(new NextRequest("http://localhost/api/partners/applications/a1", { method: "PATCH", body: JSON.stringify({ status: "APPROVED" }) }), { params: Promise.resolve({ id: "a1" }) });
  assert.equal(res409.status, 409);

  const hidden = setup();
  const hiddenRoute = loadMemberRoute("src/app/api/partners/applications/[id]/route.ts", hidden.mocks) as unknown as {
    PATCH: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const res200 = await hiddenRoute.PATCH(new NextRequest("http://localhost/api/partners/applications/a1", { method: "PATCH", body: JSON.stringify({ status: "HIDDEN" }) }), { params: Promise.resolve({ id: "a1" }) });
  assert.equal(res200.status, 200);
  assert.deepEqual(hidden.calls[0].args, { where: { id: "a1", status: "APPROVED" }, data: { status: "HIDDEN" } });
  assert.deepEqual(hidden.calls.slice(1), [{ name: "revalidatePath", args: "/" }, { name: "revalidatePath", args: "/admin/partners" }]);
});
