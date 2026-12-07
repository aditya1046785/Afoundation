import assert from "node:assert/strict";
import { test } from "node:test";
import prisma from "../lib/prisma";
import { authConfig } from "../lib/auth";
import { getApprovedMember } from "../lib/services/member-access";

test("approval helper checks current database state on every call", async () => {
    let calls = 0;
    let approved = true;
    const db = { member: { findUnique: async (args: unknown) => {
        calls++;
        assert.deepEqual(args, { where: { userId: "u1" }, select: { id: true, isApproved: true } });
        return { id: "m1", isApproved: approved };
    } } };
    assert.equal((await getApprovedMember("u1", db as unknown as typeof prisma))?.id, "m1");
    approved = false;
    assert.equal(await getApprovedMember("u1", db as unknown as typeof prisma), null);
    assert.equal(calls, 2);
});

test("JWT refresh preserves account revocation, approval and refresh interval", async (t) => {
    const jwt = authConfig.callbacks!.jwt!;
    let record: unknown;
    let lookupCount = 0;
    const originalUserLookup = prisma.user.findUnique;
    const originalMemberLookup = prisma.member.findUnique;
    prisma.user.findUnique = (async () => { lookupCount++; return record; }) as unknown as typeof originalUserLookup;
    prisma.member.findUnique = (async () => { throw new Error("Unnecessary fallback lookup"); }) as unknown as typeof originalMemberLookup;
    t.after(() => {
        prisma.user.findUnique = originalUserLookup;
        prisma.member.findUnique = originalMemberLookup;
    });
    const refresh = (role: string, checkedAt = 0) => jwt({
        token: { id: "u1", role, isApproved: true, statusCheckedAt: checkedAt },
    } as Parameters<typeof jwt>[0]);

    record = { role: "MEMBER", isActive: true, member: { isApproved: false } };
    assert.equal((await refresh("MEMBER"))?.isApproved, false);
    record = { role: "MEMBER", isActive: false, member: { isApproved: true } };
    assert.equal(await refresh("MEMBER"), null);
    record = null;
    assert.equal(await refresh("ADMIN"), null);
    record = { role: "MEMBER", isActive: true, member: null };
    assert.equal(await refresh("MEMBER"), null);
    record = { role: "ADMIN", isActive: true, member: null };
    assert.equal((await refresh("ADMIN"))?.role, "ADMIN");
    record = { role: "MANAGER", isActive: true, member: { isApproved: true } };
    assert.equal((await refresh("ADMIN"))?.role, "MANAGER");
    const calls = lookupCount;
    await refresh("ADMIN", Date.now());
    assert.equal(lookupCount, calls);
});
