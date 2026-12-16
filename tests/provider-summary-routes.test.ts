import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

test("GET /api/upload requires auth and returns Cloudinary signing parameters", async () => {
  const unauth = await loadMemberRoute("src/app/api/upload/route.ts", {
    "@/lib/auth": { auth: async () => null },
  }).GET(new NextRequest("http://localhost/api/upload"));
  assert.equal(unauth.status, 401);

  const prev = {
    cloud: process.env.CLOUDINARY_CLOUD_NAME,
    key: process.env.CLOUDINARY_API_KEY,
    secret: process.env.CLOUDINARY_API_SECRET,
  };
  process.env.CLOUDINARY_CLOUD_NAME = "demo_cloud";
  process.env.CLOUDINARY_API_KEY = "demo_key";
  process.env.CLOUDINARY_API_SECRET = "demo_secret";
  try {
    const res = await loadMemberRoute("src/app/api/upload/route.ts", {
      "@/lib/auth": { auth: async () => ({ user: { id: "u1" } }) },
      cloudinary: {
        v2: {
          config: () => undefined,
          utils: { api_sign_request: (params: Record<string, unknown>) => `sig_${params.folder}` },
        },
      },
    }).GET(new NextRequest("http://localhost/api/upload"));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.folder, "nirashray");
    assert.equal(body.data.signature, "sig_nirashray");
    assert.equal(body.data.cloudName, "demo_cloud");
    assert.equal(body.data.apiKey, "demo_key");
    assert.equal(typeof body.data.timestamp, "number");
  } finally {
    process.env.CLOUDINARY_CLOUD_NAME = prev.cloud;
    process.env.CLOUDINARY_API_KEY = prev.key;
    process.env.CLOUDINARY_API_SECRET = prev.secret;
  }
});

test("POST /api/test-email preserves env check, validation and Resend result shape", async () => {
  const env = process.env.NODE_ENV;
  Object.assign(process.env, { NODE_ENV: "test" });
  const prevKey = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    const mocks = {
      resend: {
        Resend: class {
          emails = { send: async (payload: unknown) => ({ id: "email_1", payload }) };
        },
      },
    };
    const missingKey = await loadMemberRoute("src/app/api/test-email/route.ts", mocks).POST(
      new NextRequest("http://localhost/api/test-email", { method: "POST", body: JSON.stringify({ to: "a@b.com" }) }),
    );
    assert.equal(missingKey.status, 500);

    process.env.RESEND_API_KEY = "re_test";
    const missingTo = await loadMemberRoute("src/app/api/test-email/route.ts", mocks).POST(
      new NextRequest("http://localhost/api/test-email", { method: "POST", body: JSON.stringify({}) }),
    );
    assert.equal(missingTo.status, 400);

    const ok = await loadMemberRoute("src/app/api/test-email/route.ts", mocks).POST(
      new NextRequest("http://localhost/api/test-email", { method: "POST", body: JSON.stringify({ to: "a@b.com", name: "Asha" }) }),
    );
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.equal(body.success, true);
    assert.equal(body.data.id, "email_1");
  } finally {
    if (env === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Object.assign(process.env, { NODE_ENV: env });
    process.env.RESEND_API_KEY = prevKey;
  }
});

test("dashboard/stats and public/recent-donations route through logic facades with preserved field placement", async () => {
  const forbidden = await loadMemberRoute("src/app/api/dashboard/stats/route.ts", {
    "@/lib/auth": { auth: async () => ({ user: { id: "u1", role: "MEMBER" } }) },
  }).GET(new NextRequest("http://localhost/api/dashboard/stats"));
  assert.equal(forbidden.status, 403);

  const statsRes = await loadMemberRoute("src/app/api/dashboard/stats/route.ts", {
    "@/lib/auth": { auth: async () => ({ user: { id: "u1", role: "MANAGER" } }) },
    "@/lib/services/dashboard": { getDashboardStats: async () => ({ stats: { totalMembers: 4 } }) },
  }).GET(new NextRequest("http://localhost/api/dashboard/stats"));
  assert.equal(statsRes.status, 200);
  assert.deepEqual(await statsRes.json(), { success: true, data: { stats: { totalMembers: 4 } } });

  const pubRes = await loadMemberRoute("src/app/api/public/recent-donations/route.ts", {
    "@/lib/services/public-donations": { getPublicDonationSummary: async () => ({ totalRaised: 1000, approvedMembers: 5 }) },
  }).GET(new NextRequest("http://localhost/api/public/recent-donations"));
  assert.equal(pubRes.status, 200);
  assert.deepEqual(await pubRes.json(), { success: true, totalRaised: 1000, approvedMembers: 5 });
});

test("production has no bulk receipt deletion or test mail dispatch", async () => {
  const env = process.env.NODE_ENV;
  Object.assign(process.env, { NODE_ENV: "production" });
  try {
    const route = loadMemberRoute("src/app/api/test-email/route.ts", {
      "@/logic/test-email": { sendTestEmail: () => assert.fail("unexpected mail") },
    });
    const response = await route.POST(new NextRequest("http://localhost/api/test-email", { method: "POST" }));
    assert.equal(response.status, 404);
    const receipts = loadMemberRoute("src/app/api/receipts/route.ts", {
      "@/lib/auth": {}, "@/logic/receipt-list": {}, "@/logic/receipt-manual": {},
    });
    assert.equal("DELETE" in receipts, false);
  } finally {
    if (env === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Object.assign(process.env, { NODE_ENV: env });
  }
});
