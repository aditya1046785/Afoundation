import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(role: string | null = "ADMIN") {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    announcement: {
      findMany: async (args: unknown) => { calls.push({ name: "announcement.findMany", args }); return [{ id: "a1" }]; },
      create: async (args: unknown) => { calls.push({ name: "announcement.create", args }); return { id: "a1" }; },
      update: async (args: unknown) => { calls.push({ name: "announcement.update", args }); return { id: "a1" }; },
      delete: async (args: unknown) => { calls.push({ name: "announcement.delete", args }); return { id: "a1" }; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (role === null ? null : { user: { id: "u1", role } }) },
  };
  return { calls, mocks };
}

test("GET /api/announcements filters active date window for public and bypasses for admin=true", async () => {
  const pub = setup(null);
  const resPub = await loadMemberRoute("src/app/api/announcements/route.ts", pub.mocks).GET(
    new NextRequest("http://localhost/api/announcements"),
  );
  assert.equal(resPub.status, 200);
  const pubArgs = pub.calls[0].args as { where: { isActive?: boolean; startDate?: unknown; OR?: unknown[] }; orderBy: unknown };
  assert.equal(pubArgs.where.isActive, true);
  assert.ok(pubArgs.where.startDate);
  assert.equal(pubArgs.where.OR?.length, 2);
  assert.deepEqual(pubArgs.orderBy, { createdAt: "desc" });

  const admin = setup(null);
  const resAdmin = await loadMemberRoute("src/app/api/announcements/route.ts", admin.mocks).GET(
    new NextRequest("http://localhost/api/announcements?admin=true"),
  );
  assert.equal(resAdmin.status, 200);
  assert.deepEqual(admin.calls[0].args, { where: {}, orderBy: { createdAt: "desc" } });
});

test("POST /api/announcements validates, checks admin role, and maps dates with defaults", async () => {
  const forbidden = await loadMemberRoute("src/app/api/announcements/route.ts", setup("MEMBER").mocks).POST(
    new NextRequest("http://localhost/api/announcements", { method: "POST", body: JSON.stringify({}) }),
  );
  assert.equal(forbidden.status, 403);

  const invalid = await loadMemberRoute("src/app/api/announcements/route.ts", setup().mocks).POST(
    new NextRequest("http://localhost/api/announcements", { method: "POST", body: JSON.stringify({ message: "hi" }) }),
  );
  assert.equal(invalid.status, 400);

  const ok = setup();
  const res = await loadMemberRoute("src/app/api/announcements/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/announcements", {
      method: "POST",
      body: JSON.stringify({ message: "Important update", startDate: "2026-12-10T00:00:00.000Z" }),
    }),
  );
  assert.equal(res.status, 201);
  const data = (ok.calls[0].args as { data: Record<string, unknown> }).data;
  assert.equal(data.type, "INFO");
  assert.equal(data.isActive, true);
  assert.ok(data.startDate instanceof Date);
  assert.equal(data.endDate, null);
});

test("PUT and DELETE /api/announcements/[id] preserve update date mapping and deletion", async () => {
  const putSetup = setup();
  const putRoute = loadMemberRoute("src/app/api/announcements/[id]/route.ts", putSetup.mocks) as unknown as {
    PUT: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const putRes = await putRoute.PUT(
    new NextRequest("http://localhost/api/announcements/a1", { method: "PUT", body: JSON.stringify({ message: "Updated" }) }),
    { params: Promise.resolve({ id: "a1" }) },
  );
  assert.equal(putRes.status, 200);
  const putArgs = putSetup.calls[0].args as { where: { id: string }; data: { startDate?: unknown; endDate: unknown } };
  assert.equal(putArgs.where.id, "a1");
  assert.equal(putArgs.data.startDate, undefined);
  assert.equal(putArgs.data.endDate, null);

  const delSetup = setup();
  const delRoute = loadMemberRoute("src/app/api/announcements/[id]/route.ts", delSetup.mocks) as unknown as {
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const delRes = await delRoute.DELETE(
    new NextRequest("http://localhost/api/announcements/a1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "a1" }) },
  );
  assert.equal(delRes.status, 200);
  assert.deepEqual(await delRes.json(), { success: true, message: "Announcement deleted" });
  assert.deepEqual(delSetup.calls[0].args, { where: { id: "a1" } });
});
