import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(role: string | null = "ADMIN") {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    galleryPhoto: {
      findMany: async (args: unknown) => { calls.push({ name: "photo.findMany", args }); return [{ id: "ph1" }]; },
      create: async (args: unknown) => { calls.push({ name: "photo.create", args }); return { id: "ph1" }; },
      delete: async (args: unknown) => { calls.push({ name: "photo.delete", args }); return { id: "ph1" }; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (role === null ? null : { user: { id: "u1", role } }) },
    "@/lib/public-cache": { revalidatePublicContent: () => calls.push({ name: "revalidatePublicContent" }) },
  };
  return { calls, mocks };
}

test("GET and POST /api/gallery/photos enforce required albumId, default displayOrder and invalidation", async () => {
  const missingAlbum = await loadMemberRoute("src/app/api/gallery/photos/route.ts", setup(null).mocks).GET(
    new NextRequest("http://localhost/api/gallery/photos"),
  );
  assert.equal(missingAlbum.status, 400);

  const list = setup(null);
  const getRes = await loadMemberRoute("src/app/api/gallery/photos/route.ts", list.mocks).GET(
    new NextRequest("http://localhost/api/gallery/photos?albumId=al1"),
  );
  assert.equal(getRes.status, 200);
  assert.deepEqual(list.calls[0].args, {
    where: { albumId: "al1" },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  const forbidden = await loadMemberRoute("src/app/api/gallery/photos/route.ts", setup("MEMBER").mocks).POST(
    new NextRequest("http://localhost/api/gallery/photos", { method: "POST", body: JSON.stringify({}) }),
  );
  assert.equal(forbidden.status, 403);

  const ok = setup();
  const postRes = await loadMemberRoute("src/app/api/gallery/photos/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/gallery/photos", {
      method: "POST",
      body: JSON.stringify({ albumId: "al1", imageUrl: "https://cdn.example/1.jpg", caption: "Hi" }),
    }),
  );
  assert.equal(postRes.status, 201);
  assert.deepEqual(ok.calls, [
    { name: "photo.create", args: { data: { albumId: "al1", imageUrl: "https://cdn.example/1.jpg", caption: "Hi", displayOrder: 0 } } },
    { name: "revalidatePublicContent" },
  ]);
});

test("DELETE /api/gallery/photos/[id] enforces admin auth, deletes and invalidates", async () => {
  const delSetup = setup();
  const route = loadMemberRoute("src/app/api/gallery/photos/[id]/route.ts", delSetup.mocks) as unknown as {
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const res = await route.DELETE(
    new NextRequest("http://localhost/api/gallery/photos/ph1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "ph1" }) },
  );
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { success: true, message: "Photo deleted" });
  assert.deepEqual(delSetup.calls, [
    { name: "photo.delete", args: { where: { id: "ph1" } } },
    { name: "revalidatePublicContent" },
  ]);
});
