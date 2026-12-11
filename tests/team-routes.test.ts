import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(role: string | null = "ADMIN") {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    teamMember: {
      findMany: async (args: unknown) => { calls.push({ name: "team.findMany", args }); return [{ id: "t1" }]; },
      create: async (args: unknown) => { calls.push({ name: "team.create", args }); return { id: "t1" }; },
      update: async (args: unknown) => { calls.push({ name: "team.update", args }); return { id: "t1" }; },
      delete: async (args: unknown) => { calls.push({ name: "team.delete", args }); return { id: "t1" }; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (role === null ? null : { user: { id: "u1", role } }) },
    "@/lib/public-cache": { revalidatePublicContent: () => calls.push({ name: "revalidatePublicContent" }) },
  };
  return { calls, mocks };
}

const validMember = { name: "Asha Devi", role: "Trustee", photo: "https://cdn.example/asha.jpg", category: "CORE_TEAM" };

test("GET and POST /api/team preserve visibility, category, admin flag, ordering and invalidation", async () => {
  const pub = setup(null);
  await loadMemberRoute("src/app/api/team/route.ts", pub.mocks).GET(
    new NextRequest("http://localhost/api/team?category=CORE_TEAM"),
  );
  assert.deepEqual(pub.calls[0].args, {
    where: { isVisible: true, category: "CORE_TEAM" },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  const admin = setup();
  await loadMemberRoute("src/app/api/team/route.ts", admin.mocks).GET(
    new NextRequest("http://localhost/api/team?admin=true"),
  );
  assert.deepEqual((admin.calls[0].args as { where: unknown }).where, {});

  const forbidden = await loadMemberRoute("src/app/api/team/route.ts", setup("MEMBER").mocks).POST(
    new NextRequest("http://localhost/api/team", { method: "POST", body: JSON.stringify(validMember) }),
  );
  assert.equal(forbidden.status, 403);

  const ok = setup();
  const created = await loadMemberRoute("src/app/api/team/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/team", { method: "POST", body: JSON.stringify(validMember) }),
  );
  assert.equal(created.status, 201);
  assert.deepEqual(ok.calls.map((c) => c.name), ["team.create", "revalidatePublicContent"]);
});

test("PUT and DELETE /api/team/[id] validate, update/delete and invalidate", async () => {
  const putSetup = setup();
  const route = loadMemberRoute("src/app/api/team/[id]/route.ts", putSetup.mocks) as unknown as {
    PUT: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const badPut = await route.PUT(
    new NextRequest("http://localhost/api/team/t1", { method: "PUT", body: JSON.stringify({ name: "A" }) }),
    { params: Promise.resolve({ id: "t1" }) },
  );
  assert.equal(badPut.status, 400);

  const okPut = await route.PUT(
    new NextRequest("http://localhost/api/team/t1", { method: "PUT", body: JSON.stringify(validMember) }),
    { params: Promise.resolve({ id: "t1" }) },
  );
  assert.equal(okPut.status, 200);
  assert.deepEqual(putSetup.calls.map((c) => c.name), ["team.update", "revalidatePublicContent"]);

  const delSetup = setup();
  const delRoute = loadMemberRoute("src/app/api/team/[id]/route.ts", delSetup.mocks) as unknown as {
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const delRes = await delRoute.DELETE(
    new NextRequest("http://localhost/api/team/t1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "t1" }) },
  );
  assert.equal(delRes.status, 200);
  assert.deepEqual(await delRes.json(), { success: true, message: "Team member deleted" });
  assert.deepEqual(delSetup.calls, [{ name: "team.delete", args: { where: { id: "t1" } } }, { name: "revalidatePublicContent" }]);
});
