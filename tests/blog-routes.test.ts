import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(options: { role?: string | null; post?: Record<string, unknown> | null } = {}) {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    blogPost: {
      findMany: async (args: unknown) => { calls.push({ name: "blog.findMany", args }); return [{ id: "p1" }]; },
      count: async (args: unknown) => { calls.push({ name: "blog.count", args }); return 1; },
      findUnique: async (args: unknown) => { calls.push({ name: "blog.findUnique", args }); return "post" in options ? options.post : { id: "p1", views: 5, publishedAt: null }; },
      create: async (args: unknown) => { calls.push({ name: "blog.create", args }); return { id: "p1" }; },
      update: async (args: unknown) => { calls.push({ name: "blog.update", args }); return { id: "p1", views: 6 }; },
      delete: async (args: unknown) => { calls.push({ name: "blog.delete", args }); return { id: "p1" }; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (options.role === null ? null : { user: { id: "u1", role: options.role || "ADMIN" } }) },
  };
  return { calls, mocks };
}

const validPost = {
  title: "Hello World",
  slug: "hello-world",
  excerpt: "A short summary of the post.",
  content: "This is a sufficiently long body content for the blog post validation check.",
  category: "News",
  status: "PUBLISHED",
};

test("GET and POST /api/blog preserve admin flag, slug error and publication timestamps", async () => {
  const pub = setup({ role: null });
  await loadMemberRoute("src/app/api/blog/route.ts", pub.mocks).GET(new NextRequest("http://localhost/api/blog?status=DRAFT&category=News"));
  assert.deepEqual((pub.calls[0].args as { where: unknown }).where, { status: "PUBLISHED", category: "News" });

  const admin = setup();
  await loadMemberRoute("src/app/api/blog/route.ts", admin.mocks).GET(new NextRequest("http://localhost/api/blog?admin=true&status=DRAFT"));
  assert.deepEqual((admin.calls[0].args as { where: unknown }).where, { status: "DRAFT" });

  const dup = await loadMemberRoute("src/app/api/blog/route.ts", setup({ post: { id: "p1" } }).mocks).POST(
    new NextRequest("http://localhost/api/blog", { method: "POST", body: JSON.stringify(validPost) }),
  );
  assert.equal(dup.status, 400);
  assert.equal((await dup.json()).error, "Slug already exists");

  const ok = setup({ post: null });
  const created = await loadMemberRoute("src/app/api/blog/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/blog", { method: "POST", body: JSON.stringify(validPost) }),
  );
  assert.equal(created.status, 201);
  const createData = (ok.calls[1].args as { data: { publishedAt: unknown; authorId: string } }).data;
  assert.ok(createData.publishedAt instanceof Date);
  assert.equal(createData.authorId, "u1");
});

test("GET, PUT and DELETE /api/blog/[id] return pre-increment view, preserve publishedAt and delete", async () => {
  const getSetup = setup({ post: { id: "p1", views: 5 } });
  const getRoute = loadMemberRoute("src/app/api/blog/[id]/route.ts", getSetup.mocks) as unknown as {
    GET: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const getRes = await getRoute.GET(
    new NextRequest("http://localhost/api/blog/p1"),
    { params: Promise.resolve({ id: "p1" }) },
  );
  assert.equal(getRes.status, 200);
  assert.equal((await getRes.json()).data.views, 5);
  assert.deepEqual(getSetup.calls[1], { name: "blog.update", args: { where: { id: "p1" }, data: { views: { increment: 1 } } } });

  const existingDate = new Date("2026-01-01T00:00:00.000Z");
  const putSetup = setup({ post: { id: "p1", publishedAt: existingDate } });
  const putRoute = loadMemberRoute("src/app/api/blog/[id]/route.ts", putSetup.mocks) as unknown as {
    PUT: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  await putRoute.PUT(
    new NextRequest("http://localhost/api/blog/p1", { method: "PUT", body: JSON.stringify(validPost) }),
    { params: Promise.resolve({ id: "p1" }) },
  );
  assert.equal((putSetup.calls[1].args as { data: { publishedAt: Date } }).data.publishedAt, existingDate);

  const delSetup = setup();
  const delRoute = loadMemberRoute("src/app/api/blog/[id]/route.ts", delSetup.mocks) as unknown as {
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const delRes = await delRoute.DELETE(
    new NextRequest("http://localhost/api/blog/p1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "p1" }) },
  );
  assert.equal(delRes.status, 200);
  assert.deepEqual(await delRes.json(), { success: true, message: "Post deleted" });
});
