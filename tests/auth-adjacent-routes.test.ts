import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

function setup(options: { user?: Record<string, unknown> | null; session?: boolean; validPass?: boolean; fail?: boolean } = {}) {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    user: {
      findUnique: async (args: unknown) => {
        calls.push({ name: "user.findUnique", args });
        if (options.fail) throw new Error("db error");
        return "user" in options ? options.user : { id: "u1", password: "old_hash", position: "VOLUNTEER" };
      },
      update: async (args: unknown) => { calls.push({ name: "user.update", args }); return { id: "u1" }; },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => (options.session === false ? null : { user: { id: "u1" } }) },
    bcryptjs: {
      compare: async (plain: string, hash: string) => { calls.push({ name: "bcrypt.compare", args: { plain, hash } }); return options.validPass !== false; },
      hash: async (plain: string, cost: number) => { calls.push({ name: "bcrypt.hash", args: { plain, cost } }); return "new_hash"; },
    },
  };
  return { calls, mocks };
}

test("POST /api/auth/change-password validates, verifies password and hashes with cost 12", async () => {
  const unauth = await loadMemberRoute("src/app/api/auth/change-password/route.ts", setup({ session: false }).mocks).POST(
    new NextRequest("http://localhost/api/auth/change-password", { method: "POST", body: JSON.stringify({}) }),
  );
  assert.equal(unauth.status, 401);

  const short = await loadMemberRoute("src/app/api/auth/change-password/route.ts", setup().mocks).POST(
    new NextRequest("http://localhost/api/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword: "old", newPassword: "123" }) }),
  );
  assert.equal(short.status, 400);

  const notFound = await loadMemberRoute("src/app/api/auth/change-password/route.ts", setup({ user: null }).mocks).POST(
    new NextRequest("http://localhost/api/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword: "old", newPassword: "newpassword1" }) }),
  );
  assert.equal(notFound.status, 404);

  const wrong = await loadMemberRoute("src/app/api/auth/change-password/route.ts", setup({ validPass: false }).mocks).POST(
    new NextRequest("http://localhost/api/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword: "old", newPassword: "newpassword1" }) }),
  );
  assert.equal(wrong.status, 400);

  const ok = setup();
  const res = await loadMemberRoute("src/app/api/auth/change-password/route.ts", ok.mocks).POST(
    new NextRequest("http://localhost/api/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword: "old", newPassword: "newpassword1" }) }),
  );
  assert.equal(res.status, 200);
  assert.deepEqual(ok.calls[2], { name: "bcrypt.hash", args: { plain: "newpassword1", cost: 12 } });
  assert.deepEqual(ok.calls[3], { name: "user.update", args: { where: { id: "u1" }, data: { password: "new_hash" } } });
});

test("GET /api/auth/position normalizes email and preserves missing-user response", async () => {
  const noEmail = await loadMemberRoute("src/app/api/auth/position/route.ts", setup().mocks).GET(
    new NextRequest("http://localhost/api/auth/position"),
  );
  assert.equal(noEmail.status, 400);

  const missing = await loadMemberRoute("src/app/api/auth/position/route.ts", setup({ user: null }).mocks).GET(
    new NextRequest("http://localhost/api/auth/position?email=USER@Example.com"),
  );
  assert.equal(missing.status, 200);
  assert.deepEqual(await missing.json(), { success: false, position: null });

  const ok = setup();
  const found = await loadMemberRoute("src/app/api/auth/position/route.ts", ok.mocks).GET(
    new NextRequest("http://localhost/api/auth/position?email=%20USER@Example.com%20"),
  );
  assert.equal(found.status, 200);
  assert.deepEqual(await found.json(), { success: true, position: "VOLUNTEER" });
  assert.deepEqual(ok.calls[0].args, { where: { email: "user@example.com" }, select: { position: true } });
});

test("GET /api/register/captcha returns signed arithmetic challenge shape", async () => {
  const res = await loadMemberRoute("src/app/api/register/captcha/route.ts", {}).GET(
    new NextRequest("http://localhost/api/register/captcha"),
  );
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.match(body.data.prompt, /^What is \d+ [+-] \d+\?$/);
  assert.match(body.data.token, /^[A-Za-z0-9_-]+\.[a-f0-9]{64}$/);
});
