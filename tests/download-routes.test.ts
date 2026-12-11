import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(role: string | null = "ADMIN") {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    downloadDocument: {
      findMany: async (args: unknown) => { calls.push({ name: "doc.findMany", args }); return [{ id: "d1" }]; },
      create: async (args: unknown) => { calls.push({ name: "doc.create", args }); return { id: "d1" }; },
      update: async (args: unknown) => { calls.push({ name: "doc.update", args }); return { id: "d1", downloadCount: 1 }; },
      delete: async (args: unknown) => { calls.push({ name: "doc.delete", args }); return { id: "d1" }; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (role === null ? null : { user: { id: "u1", role } }) },
    "@/lib/public-cache": { revalidatePublicContent: () => calls.push({ name: "revalidatePublicContent" }) },
  };
  return { calls, mocks };
}

test("GET and POST /api/downloads preserve visibility, category, admin flag, ordering and invalidation", async () => {
  const pub = setup(null);
  await loadMemberRoute("src/app/api/downloads/route.ts", pub.mocks).GET(
    new NextRequest("http://localhost/api/downloads?category=REPORTS"),
  );
  assert.deepEqual(pub.calls[0].args, {
    where: { isVisible: true, category: "REPORTS" },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  const admin = setup();
  await loadMemberRoute("src/app/api/downloads/route.ts", admin.mocks).GET(
    new NextRequest("http://localhost/api/downloads?admin=true"),
  );
  assert.deepEqual((admin.calls[0].args as { where: unknown }).where, {});

  const forbidden = await loadMemberRoute("src/app/api/downloads/route.ts", setup("MEMBER").mocks).POST(
    new NextRequest("http://localhost/api/downloads", { method: "POST", body: JSON.stringify({}) }),
  );
  assert.equal(forbidden.status, 403);

  const ok = setup();
  const created = await loadMemberRoute("src/app/api/downloads/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/downloads", {
      method: "POST",
      body: JSON.stringify({ title: "Annual Report", fileUrl: "https://cdn.example/report.pdf", category: "REPORTS" }),
    }),
  );
  assert.equal(created.status, 201);
  assert.deepEqual(ok.calls.map((c) => c.name), ["doc.create", "revalidatePublicContent"]);
});

test("PUT, DELETE and public PATCH /api/downloads/[id] preserve guards, invalidation and counter increment", async () => {
  const patchSetup = setup(null);
  const patchRoute = loadMemberRoute("src/app/api/downloads/[id]/route.ts", patchSetup.mocks) as unknown as {
    PATCH: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const patchRes = await patchRoute.PATCH(
    new NextRequest("http://localhost/api/downloads/d1", { method: "PATCH" }),
    { params: Promise.resolve({ id: "d1" }) },
  );
  assert.equal(patchRes.status, 200);
  assert.deepEqual(patchSetup.calls, [{ name: "doc.update", args: { where: { id: "d1" }, data: { downloadCount: { increment: 1 } } } }]);

  const putSetup = setup();
  const putRoute = loadMemberRoute("src/app/api/downloads/[id]/route.ts", putSetup.mocks) as unknown as {
    PUT: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  await putRoute.PUT(
    new NextRequest("http://localhost/api/downloads/d1", { method: "PUT", body: JSON.stringify({ title: "Updated" }) }),
    { params: Promise.resolve({ id: "d1" }) },
  );
  assert.deepEqual(putSetup.calls, [
    { name: "doc.update", args: { where: { id: "d1" }, data: { title: "Updated" } } },
    { name: "revalidatePublicContent" },
  ]);

  const delSetup = setup();
  const delRoute = loadMemberRoute("src/app/api/downloads/[id]/route.ts", delSetup.mocks) as unknown as {
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const delRes = await delRoute.DELETE(
    new NextRequest("http://localhost/api/downloads/d1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "d1" }) },
  );
  assert.equal(delRes.status, 200);
  assert.deepEqual(await delRes.json(), { success: true, message: "Document deleted" });
  assert.deepEqual(delSetup.calls, [{ name: "doc.delete", args: { where: { id: "d1" } } }, { name: "revalidatePublicContent" }]);
});
