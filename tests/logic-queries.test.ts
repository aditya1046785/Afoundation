import assert from "node:assert/strict";
import { test } from "node:test";
import type { QueryDb } from "../src/types/logic";
import { findMemberByEmail } from "../src/logic/members";
import { findUserByEmail } from "../src/logic/users";
import { resolveReferral } from "../src/logic/referrals";
import { allocateMemberId } from "../src/logic/member-ids";
import { allocateReceiptNumber, getReceiptByNumber } from "../src/logic/receipts";
import { findOpenEvent, findOpenEvents } from "../src/logic/events";

test("email and referral queries preserve normalization, projections and missing results", async () => {
    const calls: unknown[] = [];
    const lookup = async (args: unknown) => { calls.push(args); return null; };
    const db = { member: { findFirst: lookup, findUnique: lookup }, user: { findUnique: lookup } } as unknown as QueryDb;
    assert.equal(await findMemberByEmail(db, " A@B.COM ", { normalize: false }, { select: { id: true } }), null);
    await findMemberByEmail(db, " A@B.COM ", { normalize: true }, {});
    await findUserByEmail(db, " A@B.COM ", { normalize: true }, { where: { email: "ignored" }, select: { position: true } });
    await resolveReferral(db, " NF-2026-0001 ", { where: { memberId: "ignored" }, select: { id: true } });
    assert.deepEqual(calls, [
        { where: { user: { email: " A@B.COM " } }, select: { id: true } },
        { where: { user: { email: "a@b.com" } } },
        { where: { email: "a@b.com" }, select: { position: true } },
        { where: { memberId: " NF-2026-0001 " }, select: { id: true } },
    ]);
});

test("member IDs retain public/admin differences and use the supplied transaction", async () => {
    let latest: { memberId: string } | null = null;
    const db = { member: { findFirst: async (args: unknown) => {
        assert.deepEqual(args, { where: { memberId: { startsWith: "NF-2026-" } }, orderBy: { memberId: "desc" }, select: { memberId: true } });
        return latest;
    } } } as unknown as QueryDb;
    const publicOptions = { mode: "public", retryOffset: 0, year: 2026 } as const;
    assert.equal(await allocateMemberId(db, publicOptions), "NF-2026-0001");
    latest = { memberId: "NF-2026-0042" };
    assert.equal(await allocateMemberId(db, publicOptions), "NF-2026-0043");
    assert.equal(await allocateMemberId(db, { mode: "admin", retryOffset: 2, year: 2026 }), "NF-2026-0045");
    latest = { memberId: "NF-2026-bad" };
    assert.equal(await allocateMemberId(db, publicOptions), "NF-2026-0001");
    assert.equal(await allocateMemberId(db, { mode: "admin", retryOffset: 4, year: 2026 }), "NF-2026-0005");
});

test("concurrent receipt allocation uses distinct sequence values", async () => {
    const calls: unknown[] = [];
    let serial = 10;
    const db = {
        $queryRaw: async () => [{ serial: BigInt(++serial) }],
        donation: { findUnique: async (args: unknown) => { calls.push(args); return null; } },
    } as unknown as QueryDb;
    const year = new Date().getFullYear();
    const numbers = await Promise.all([allocateReceiptNumber(db), allocateReceiptNumber(db)]);
    assert.deepEqual(numbers, [`DON-${year}-00011`, `DON-${year}-00012`]);
    assert.equal(await getReceiptByNumber(db, "missing", { where: { receiptNumber: "ignored" }, include: { member: true } }), null);
    assert.deepEqual(calls[0], { where: { receiptNumber: "missing" }, include: { member: true } });
});

test("event queries retain strict expiry, legacy fallback and list projections/order/limits", async () => {
    const calls: unknown[] = [];
    const db = { event: {
        findFirst: async (args: unknown) => { calls.push(args); return null; },
        findMany: async (args: unknown) => { calls.push(args); return []; },
    } } as unknown as QueryDb;
    const now = new Date("2026-12-11T12:00:00Z");
    assert.equal(await findOpenEvent(db, "event1", now), null);
    await findOpenEvents(db, { now, allowNullEndDate: true }, { select: { id: true }, orderBy: { date: "asc" }, take: 3 });
    assert.deepEqual(calls, [
        { where: { id: "event1", isPublished: true, endDate: { gt: now } } },
        { select: { id: true }, orderBy: { date: "asc" }, take: 3, where: { isPublished: true, OR: [
            { endDate: { gt: now } }, { endDate: null, date: { gte: now } },
        ] } },
    ]);
});

test("query errors propagate to existing caller error handling", async () => {
    const db = { $queryRaw: async () => { throw new Error("database unavailable"); } } as unknown as QueryDb;
    await assert.rejects(allocateReceiptNumber(db), /database unavailable/);
});
