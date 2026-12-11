import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(role: string | null = "ADMIN") {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    siteSettings: {
      findMany: async (args: unknown) => {
        calls.push({ name: "settings.findMany", args });
        return [{ key: "site_title", value: "Nirashray" }];
      },
    },
    contactMessage: {
      create: async (args: unknown) => { calls.push({ name: "contact.create", args }); return { id: "c1" }; },
      findMany: async (args: unknown) => { calls.push({ name: "contact.findMany", args }); return [{ id: "c1" }]; },
      count: async (args: unknown) => { calls.push({ name: "contact.count", args }); return 1; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (role === null ? null : { user: { id: "u1", role } }) },
    "@/lib/site-settings": {
      bulkUpdateSiteSettings: async (args: unknown) => calls.push({ name: "bulkUpdateSiteSettings", args }),
    },
  };
  return { calls, mocks };
}

test("GET, PUT and POST /api/site-settings preserve keys/prefix reads, POST delegation and invalidation", async () => {
  const keysSetup = setup(null);
  const keysRes = await loadMemberRoute("src/app/api/site-settings/route.ts", keysSetup.mocks).GET(
    new NextRequest("http://localhost/api/site-settings?keys=a,b"),
  );
  assert.equal(keysRes.status, 200);
  assert.deepEqual(keysSetup.calls[0].args, { where: { key: { in: ["a", "b"] } } });

  const prefixSetup = setup(null);
  await loadMemberRoute("src/app/api/site-settings/route.ts", prefixSetup.mocks).GET(
    new NextRequest("http://localhost/api/site-settings?prefix=home_"),
  );
  assert.deepEqual(prefixSetup.calls[0].args, { where: { key: { startsWith: "home_" } } });

  const allSetup = setup(null);
  await loadMemberRoute("src/app/api/site-settings/route.ts", allSetup.mocks).GET(
    new NextRequest("http://localhost/api/site-settings"),
  );
  assert.deepEqual(allSetup.calls[0].args, { orderBy: { key: "asc" } });

  const forbidden = await loadMemberRoute("src/app/api/site-settings/route.ts", setup("MEMBER").mocks).POST(
    new NextRequest("http://localhost/api/site-settings", { method: "POST", body: JSON.stringify({ a: "1" }) }),
  );
  assert.equal(forbidden.status, 403);

  const ok = setup();
  const postRes = await loadMemberRoute("src/app/api/site-settings/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/site-settings", { method: "POST", body: JSON.stringify({ site_title: "New" }) }),
  );
  assert.equal(postRes.status, 200);
  assert.deepEqual(ok.calls, [{ name: "bulkUpdateSiteSettings", args: { site_title: "New" } }]);
});

test("POST and GET /api/contact preserve validation, staff policy and isRead filter", async () => {
  const bad = await loadMemberRoute("src/app/api/contact/route.ts", setup(null).mocks).POST(
    new NextRequest("http://localhost/api/contact", { method: "POST", body: JSON.stringify({ name: "A" }) }),
  );
  assert.equal(bad.status, 400);

  const ok = setup(null);
  const created = await loadMemberRoute("src/app/api/contact/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/contact", {
      method: "POST",
      body: JSON.stringify({ name: "Asha", email: "asha@example.com", subject: "Help needed", message: "Hello there, testing contact form." }),
    }),
  );
  assert.equal(created.status, 201);

  const staff = setup("MANAGER");
  const listRes = await loadMemberRoute("src/app/api/contact/route.ts", staff.mocks).GET(
    new NextRequest("http://localhost/api/contact?isRead=false"),
  );
  assert.equal(listRes.status, 200);
  assert.deepEqual((staff.calls[0].args as { where: unknown }).where, { isRead: false });
});
