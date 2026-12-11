import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(options: { role?: string | null; existing?: Record<string, unknown> | null } = {}) {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    galleryAlbum: {
      findMany: async (args: unknown) => { calls.push({ name: "album.findMany", args }); return [{ id: "al1", _count: { photos: 3 } }]; },
      findUnique: async (args: unknown) => { calls.push({ name: "album.findUnique", args }); return options.existing ?? null; },
      create: async (args: unknown) => { calls.push({ name: "album.create", args }); return { id: "al1" }; },
      update: async (args: unknown) => { calls.push({ name: "album.update", args }); return { id: "al1" }; },
      delete: async (args: unknown) => { calls.push({ name: "album.delete", args }); return { id: "al1" }; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (options.role === null ? null : { user: { id: "u1", role: options.role || "ADMIN" } }) },
    "@/lib/public-cache": { revalidatePublicContent: () => calls.push({ name: "revalidatePublicContent" }) },
  };
  return { calls, mocks };
}

test("GET and POST /api/gallery/albums preserve visibility flag, counts, ordering, slug check and invalidation", async () => {
  const pub = setup({ role: null });
  await loadMemberRoute("src/app/api/gallery/albums/route.ts", pub.mocks).GET(
    new NextRequest("http://localhost/api/gallery/albums"),
  );
  assert.deepEqual(pub.calls[0].args, {
    where: { isVisible: true },
    include: { _count: { select: { photos: true } } },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  const admin = setup();
  await loadMemberRoute("src/app/api/gallery/albums/route.ts", admin.mocks).GET(
    new NextRequest("http://localhost/api/gallery/albums?admin=true"),
  );
  assert.deepEqual((admin.calls[0].args as { where: unknown }).where, {});

  const dup = await loadMemberRoute("src/app/api/gallery/albums/route.ts", setup({ existing: { id: "al1" } }).mocks).POST(
    new NextRequest("http://localhost/api/gallery/albums", {
      method: "POST",
      body: JSON.stringify({ title: "Diwali", slug: "diwali" }),
    }),
  );
  assert.equal(dup.status, 400);
  assert.equal((await dup.json()).error, "Slug already exists");

  const ok = setup();
  const created = await loadMemberRoute("src/app/api/gallery/albums/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/gallery/albums", {
      method: "POST",
      body: JSON.stringify({ title: "Diwali", slug: "diwali" }),
    }),
  );
  assert.equal(created.status, 201);
  assert.deepEqual(ok.calls.map((c) => c.name), ["album.findUnique", "album.create", "revalidatePublicContent"]);
});

test("PUT and DELETE /api/gallery/albums/[id] preserve update data handling, deletion and invalidation", async () => {
  const putSetup = setup();
  const route = loadMemberRoute("src/app/api/gallery/albums/[id]/route.ts", putSetup.mocks) as unknown as {
    PUT: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const putRes = await route.PUT(
    new NextRequest("http://localhost/api/gallery/albums/al1", { method: "PUT", body: JSON.stringify({ title: "Updated", isVisible: false }) }),
    { params: Promise.resolve({ id: "al1" }) },
  );
  assert.equal(putRes.status, 200);
  assert.deepEqual(putSetup.calls, [
    { name: "album.update", args: { where: { id: "al1" }, data: { title: "Updated", isVisible: false } } },
    { name: "revalidatePublicContent" },
  ]);

  const delSetup = setup();
  const delRoute = loadMemberRoute("src/app/api/gallery/albums/[id]/route.ts", delSetup.mocks) as unknown as {
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const delRes = await delRoute.DELETE(
    new NextRequest("http://localhost/api/gallery/albums/al1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "al1" }) },
  );
  assert.equal(delRes.status, 200);
  assert.deepEqual(await delRes.json(), { success: true, message: "Album deleted" });
  assert.deepEqual(delSetup.calls, [
    { name: "album.delete", args: { where: { id: "al1" } } },
    { name: "revalidatePublicContent" },
  ]);
});
