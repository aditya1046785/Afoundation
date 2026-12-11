import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(options: { role?: string | null; fail?: boolean } = {}) {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    crowdfundingCampaign: {
      findMany: async (args: unknown) => { calls.push({ name: "campaign.findMany", args }); return [{ id: "c1" }]; },
      create: async (args: unknown) => {
        calls.push({ name: "campaign.create", args });
        if (options.fail) throw new Error("db error");
        return { id: "c1" };
      },
      update: async (args: unknown) => {
        calls.push({ name: "campaign.update", args });
        if (options.fail) throw new Error("db error");
        return { id: "c1" };
      },
      delete: async (args: unknown) => {
        calls.push({ name: "campaign.delete", args });
        if (options.fail) throw new Error("db error");
        return { id: "c1" };
      },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (options.role === null ? null : { user: { id: "u1", role: options.role || "ADMIN" } }) },
  };
  return { calls, mocks };
}

test("GET and POST /api/crowdfunding preserve unfiltered query, required fields and coercions", async () => {
  const list = setup({ role: null });
  const getRes = await loadMemberRoute("src/app/api/crowdfunding/route.ts", list.mocks).GET(
    new NextRequest("http://localhost/api/crowdfunding"),
  );
  assert.equal(getRes.status, 200);
  assert.deepEqual(list.calls[0].args, { orderBy: { createdAt: "desc" } });

  const forbidden = await loadMemberRoute("src/app/api/crowdfunding/route.ts", setup({ role: "MEMBER" }).mocks).POST(
    new NextRequest("http://localhost/api/crowdfunding", { method: "POST", body: JSON.stringify({}) }),
  );
  assert.equal(forbidden.status, 403);

  const missing = await loadMemberRoute("src/app/api/crowdfunding/route.ts", setup().mocks).POST(
    new NextRequest("http://localhost/api/crowdfunding", { method: "POST", body: JSON.stringify({ title: "Food" }) }),
  );
  assert.equal(missing.status, 400);

  const ok = setup();
  const postRes = await loadMemberRoute("src/app/api/crowdfunding/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/crowdfunding", {
      method: "POST",
      body: JSON.stringify({ title: "Food", description: "Desc", target: "5000", image: "https://a.png", category: "Hunger" }),
    }),
  );
  assert.equal(postRes.status, 200);
  assert.deepEqual(ok.calls[0].args, {
    data: { title: "Food", description: "Desc", target: 5000, raised: 0, image: "https://a.png", category: "Hunger", isActive: true },
  });

  const errRes = await loadMemberRoute("src/app/api/crowdfunding/route.ts", setup({ fail: true }).mocks).POST(
    new NextRequest("http://localhost/api/crowdfunding", {
      method: "POST",
      body: JSON.stringify({ title: "Food", description: "Desc", target: "5000", image: "https://a.png", category: "Hunger" }),
    }),
  );
  assert.equal(errRes.status, 500);
});

test("PUT and DELETE /api/crowdfunding/[id] whitelist fields, coerce values and handle errors", async () => {
  const putSetup = setup();
  const route = loadMemberRoute("src/app/api/crowdfunding/[id]/route.ts", putSetup.mocks) as unknown as {
    PUT: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const putRes = await route.PUT(
    new NextRequest("http://localhost/api/crowdfunding/c1", {
      method: "PUT",
      body: JSON.stringify({ title: 123, target: "7500", isActive: 0, createdAt: "ignored", extra: "ignored" }),
    }),
    { params: Promise.resolve({ id: "c1" }) },
  );
  assert.equal(putRes.status, 200);
  assert.deepEqual(putSetup.calls[0].args, {
    where: { id: "c1" },
    data: { title: "123", target: 7500, isActive: false },
  });

  const delSetup = setup();
  const delRoute = loadMemberRoute("src/app/api/crowdfunding/[id]/route.ts", delSetup.mocks) as unknown as {
    DELETE: (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
  };
  const delRes = await delRoute.DELETE(
    new NextRequest("http://localhost/api/crowdfunding/c1", { method: "DELETE" }),
    { params: Promise.resolve({ id: "c1" }) },
  );
  assert.equal(delRes.status, 200);
  assert.deepEqual(await delRes.json(), { success: true, message: "Campaign deleted." });
});
