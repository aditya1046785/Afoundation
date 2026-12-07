import assert from "node:assert/strict";
import { test } from "node:test";
import { getPagination } from "../lib/api/pagination";
import { getDashboardStats } from "../lib/services/dashboard";
import { getPublicDonationSummary } from "../lib/services/public-donations";

test("pagination preserves supported requests and endpoint defaults", () => {
    assert.deepEqual(getPagination(new URLSearchParams()), { page: 1, pageSize: 10, skip: 0 });
    assert.deepEqual(getPagination(new URLSearchParams(), 12), { page: 1, pageSize: 12, skip: 0 });
    assert.deepEqual(getPagination(new URLSearchParams("page=3&pageSize=50")), { page: 3, pageSize: 50, skip: 100 });
});

test("pagination bounds allocations and rejects malformed input", () => {
    for (const value of ["0", "-1", "NaN", "Infinity", "1.5", "12junk", "9999999999999999999999999"]) {
        assert.deepEqual(getPagination(new URLSearchParams({ page: value, pageSize: value })), { page: 1, pageSize: 10, skip: 0 });
    }
    assert.equal(getPagination(new URLSearchParams("pageSize=1000000")).pageSize, 100);
    const huge = getPagination(new URLSearchParams("page=9007199254740991&pageSize=100"));
    assert.ok(huge.skip <= 2_147_483_647);
    assert.equal(huge.skip, (huge.page - 1) * huge.pageSize);
});

for (const empty of [false, true]) {
    test(`dashboard preserves response and avoids redundant counts (empty=${empty})`, async () => {
        let calls = 0;
        const count = async () => { calls++; return empty ? 0 : 4; };
        const rows = async () => { calls++; return []; };
        const db = {
            member: { count, findMany: rows, groupBy: rows },
            donation: {
                aggregate: async (args: unknown) => {
                    calls++;
                    assert.deepEqual(args, { where: { status: "COMPLETED" }, _sum: { amount: true }, _count: true });
                    return { _sum: { amount: empty ? null : 250 }, _count: empty ? 0 : 2 };
                },
                findMany: rows,
                count: () => { throw new Error("Redundant donation count"); },
            },
            certificate: { count }, contactMessage: { count }, event: { count }, $queryRaw: rows,
        };
        const result = await getDashboardStats(db as unknown as Parameters<typeof getDashboardStats>[0]);
        assert.equal(calls, 10);
        assert.deepEqual(result, {
            stats: {
                totalMembers: empty ? 0 : 4, pendingApprovals: empty ? 0 : 4,
                totalDonations: empty ? 0 : 2, totalDonationAmount: empty ? 0 : 250,
                totalCertificates: empty ? 0 : 4, unreadMessages: empty ? 0 : 4, upcomingEvents: empty ? 0 : 4,
            },
            recentMembers: [], recentDonations: [], membersByType: [], donationsByMonth: [],
        });
    });
}

test("public summary starts all independent reads together and returns JSON-safe counts", async () => {
    const started: string[] = [];
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const recent = [{ id: "donation-1", amount: 120 }];
    const db = {
        donation: { findMany: async (args: { take: number; where: unknown }) => {
            started.push("recent");
            assert.equal(args.take, 12);
            assert.deepEqual(args.where, { status: "COMPLETED" });
            await gate;
            return recent;
        } },
        $queryRaw: async (sql: TemplateStringsArray) => {
            started.push("totals");
            assert.match(sql.join(""), /COUNT\(DISTINCT "donorEmail"\)/);
            assert.match(sql.join(""), /status = 'COMPLETED'/);
            await gate;
            return [{ totalRaised: 120, uniqueSupporters: BigInt(1) }];
        },
        member: { count: async () => { started.push("members"); await gate; return 5; } },
    };
    const pending = getPublicDonationSummary(db as unknown as Parameters<typeof getPublicDonationSummary>[0]);
    assert.deepEqual(started, ["recent", "totals", "members"]);
    release();
    const result = await pending;
    assert.deepEqual(result, { recentDonations: recent, totalRaised: 120, uniqueSupporters: 1, approvedMembers: 5 });
    assert.doesNotThrow(() => JSON.stringify(result));
});

test("public summary does not return partial success when a query fails", async () => {
    const db = {
        donation: { findMany: async () => [] },
        $queryRaw: async () => { throw new Error("database unavailable"); },
        member: { count: async () => 0 },
    };
    await assert.rejects(getPublicDonationSummary(db as unknown as Parameters<typeof getPublicDonationSummary>[0]), /database unavailable/);
});
