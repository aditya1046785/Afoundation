import assert from "node:assert/strict";
import { test } from "node:test";
import { buildDashboardSeries } from "../lib/dashboard-series";

for (const days of [30, 90, 365] as const) {
  test(`${days}-day chart preserves grouped counts, totals and final partial bucket`, () => {
    const start = new Date("2026-01-01T00:00:00Z");
    const last = new Date(start.getTime() + (days - 1) * 86400000);
    const result = buildDashboardSeries(days, start, [
      { day: start, source: "ONLINE", amount: 450, count: 3 },
      { day: start, source: "OFFLINE", amount: 200, count: 2 },
      { day: last, source: "MANUAL", amount: 125, count: 1 },
    ], [
      { day: start, isApproved: true, count: 7 },
      { day: start, isApproved: false, count: 2 },
      { day: last, isApproved: true, count: 4 },
    ]);
    assert.equal(result.series.length, days === 30 ? 30 : 13);
    assert.equal(result.series[0].donations, 650);
    assert.equal(result.series[0].approved, 7);
    assert.equal(result.series[0].pending, 2);
    assert.equal(result.series.at(-1)?.donations, 125);
    assert.equal(result.series.at(-1)?.approved, 4);
    assert.equal(result.periodDonations, 775);
    assert.equal(result.donationCount, 6);
    assert.equal(result.newMembers, 13);
    assert.deepEqual(result.sources.map(s => s.value), [450, 200, 125]);
  });
}

test("empty reporting window returns zero totals and all chart buckets", () => {
  const result = buildDashboardSeries(30, new Date("2026-01-01T00:00:00Z"), [], []);
  assert.equal(result.donationCount, 0);
  assert.equal(result.periodDonations, 0);
  assert.equal(result.newMembers, 0);
  assert.ok(result.series.every(s => s.donations === 0 && s.approved === 0 && s.pending === 0));
});
