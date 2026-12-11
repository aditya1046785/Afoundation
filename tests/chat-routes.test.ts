import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

type SetupOptions = {
  user?: { id: string; name?: string | null; role: string } | null;
  approved?: boolean;
  live?: boolean;
  existingMsg?: Record<string, unknown> | null;
  createError?: { code: string } | null;
};

function setup(options: SetupOptions = {}) {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const db = {
    chatSession: {
      findFirst: async (args: unknown) => { calls.push({ name: "session.findFirst", args }); return { id: "s1", isLive: true, messages: [] }; },
      findUnique: async (args: unknown) => { calls.push({ name: "session.findUnique", args }); return options.live === false ? { isLive: false } : { isLive: true }; },
      updateMany: async (args: unknown) => { calls.push({ name: "session.updateMany", args }); return { count: 1 }; },
      create: async (args: unknown) => { calls.push({ name: "session.create", args }); return { id: "s2", isLive: true }; },
      findMany: async (args: unknown) => { calls.push({ name: "session.findMany", args }); return [{ id: "s1", _count: { messages: 2 } }]; },
    },
    chatMessage: {
      findFirst: async (args: unknown) => { calls.push({ name: "message.findFirst", args }); return options.existingMsg ?? null; },
      create: async (args: unknown) => {
        calls.push({ name: "message.create", args });
        if (options.createError) throw options.createError;
        return { id: "m1", ...(args as { data: Record<string, unknown> }).data };
      },
    },
  };
  const mocks = {
    "@/lib/prisma": { __esModule: true, default: db },
    "@/lib/auth": { auth: async () => ("user" in options ? (options.user ? { user: options.user } : null) : { user: { id: "u1", name: "User", role: "ADMIN" } }) },
    "@/lib/services/member-access": { getApprovedMember: async () => (options.approved === false ? null : { id: "mem1", isApproved: true }) },
  };
  return { calls, mocks };
}

test("GET /api/chat enforces participant access and queries cursor with take=100", async () => {
  const unauth = await loadMemberRoute("src/app/api/chat/route.ts", setup({ user: null }).mocks).GET(new NextRequest("http://localhost/api/chat"));
  assert.equal(unauth.status, 401);

  const pending = await loadMemberRoute("src/app/api/chat/route.ts", setup({ user: { id: "u1", role: "MEMBER" }, approved: false }).mocks).GET(new NextRequest("http://localhost/api/chat"));
  assert.equal(pending.status, 403);

  const ok = setup({ user: { id: "u1", role: "MEMBER" }, approved: true });
  const res = await loadMemberRoute("src/app/api/chat/route.ts", ok.mocks).GET(
    new NextRequest("http://localhost/api/chat?after=2026-12-01T00:00:00.000Z&afterId=m0"),
  );
  assert.equal(res.status, 200);
  const query = ok.calls[0].args as { include: { messages: { take: number; orderBy: unknown; where: { OR: unknown[] } } } };
  assert.equal(query.include.messages.take, 100);
  assert.deepEqual(query.include.messages.orderBy, [{ createdAt: "asc" }, { id: "asc" }]);
  assert.equal(query.include.messages.where.OR.length, 2);
});

test("POST /api/chat handles pre-check duplicate, P2002 recovery, and live-session guard", async () => {
  const notLive = await loadMemberRoute("src/app/api/chat/route.ts", setup({ live: false }).mocks).POST(
    new NextRequest("http://localhost/api/chat", { method: "POST", body: JSON.stringify({ sessionId: "s1", content: "hi" }) }),
  );
  assert.equal(notLive.status, 400);

  const preDup = setup({ existingMsg: { id: "existing1", content: "hi" } });
  const preRes = await loadMemberRoute("src/app/api/chat/route.ts", preDup.mocks).POST(
    new NextRequest("http://localhost/api/chat", { method: "POST", body: JSON.stringify({ sessionId: "s1", content: "hi", clientId: "c1" }) }),
  );
  assert.equal(preRes.status, 200);
  assert.deepEqual(preDup.calls.map((c) => c.name), ["session.findUnique", "message.findFirst"]);

  let firstCheck = true;
  const race = setup({ createError: { code: "P2002" } });
  const raceMocks = {
    ...race.mocks,
    "@/lib/prisma": {
      __esModule: true,
      default: {
        ...(race.mocks["@/lib/prisma"] as { default: Record<string, unknown> }).default,
        chatMessage: {
          ...(race.mocks["@/lib/prisma"] as { default: { chatMessage: Record<string, unknown> } }).default.chatMessage,
          findFirst: async (args: unknown) => {
            race.calls.push({ name: "message.findFirst", args });
            if (firstCheck) { firstCheck = false; return null; }
            return { id: "recovered1", content: "hi" };
          },
        },
      },
    },
  };
  const raceRes = await loadMemberRoute("src/app/api/chat/route.ts", raceMocks).POST(
    new NextRequest("http://localhost/api/chat", { method: "POST", body: JSON.stringify({ sessionId: "s1", content: " hi ", clientId: "c1" }) }),
  );
  assert.equal(raceRes.status, 200);
  assert.deepEqual(await raceRes.json(), { success: true, data: { id: "recovered1", content: "hi" } });
  assert.deepEqual(race.calls.map((c) => c.name), ["session.findUnique", "message.findFirst", "message.create", "message.findFirst"]);
});

test("POST and GET /api/chat/session enforce staff policy, write ordering and take=20", async () => {
  const forbidden = await loadMemberRoute("src/app/api/chat/session/route.ts", setup({ user: { id: "u1", role: "MEMBER" } }).mocks).POST(
    new NextRequest("http://localhost/api/chat/session", { method: "POST", body: JSON.stringify({ action: "start" }) }),
  );
  assert.equal(forbidden.status, 403);

  const start = setup({ user: { id: "u1", role: "MANAGER" } });
  const startRes = await loadMemberRoute("src/app/api/chat/session/route.ts", start.mocks).POST(
    new NextRequest("http://localhost/api/chat/session", { method: "POST", body: JSON.stringify({ action: "start", title: "Q&A" }) }),
  );
  assert.equal(startRes.status, 200);
  assert.deepEqual(start.calls.map((c) => c.name), ["session.updateMany", "session.create"]);

  const stop = setup();
  const stopRes = await loadMemberRoute("src/app/api/chat/session/route.ts", stop.mocks).POST(
    new NextRequest("http://localhost/api/chat/session", { method: "POST", body: JSON.stringify({ action: "stop" }) }),
  );
  assert.equal(stopRes.status, 200);
  assert.deepEqual(await stopRes.json(), { success: true, message: "Session ended." });

  const list = setup();
  const listRes = await loadMemberRoute("src/app/api/chat/session/route.ts", list.mocks).GET(
    new NextRequest("http://localhost/api/chat/session"),
  );
  assert.equal(listRes.status, 200);
  assert.deepEqual(list.calls[0].args, { orderBy: { createdAt: "desc" }, take: 20, include: { _count: { select: { messages: true } } } });
});
