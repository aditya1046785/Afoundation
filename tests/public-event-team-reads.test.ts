import assert from "node:assert/strict";
import { test } from "node:test";
import { getPublicEventsPageData } from "../src/logic/events";
import { getSafeTeamImageSrc } from "../src/logic/team";

test("getPublicEventsPageData preserves null-endDate fallback for upcoming and take=12 for past", async () => {
  const calls: Array<Record<string, unknown>> = [];
  const now = new Date("2026-06-01T00:00:00.000Z");
  const fakeDb = {
    event: {
      findMany: async (args: Record<string, unknown>) => {
        calls.push(args);
        return [];
      },
    },
  } as unknown as Parameters<typeof getPublicEventsPageData>[0];

  const result = await getPublicEventsPageData(fakeDb, now);
  assert.equal(result.now, now);
  assert.equal(calls.length, 2);

  // Upcoming query uses allowNullEndDate fallback and asc ordering
  assert.deepEqual(calls[0].orderBy, { date: "asc" });
  assert.deepEqual(calls[0].where, {
    isPublished: true,
    OR: [{ endDate: { gt: now } }, { endDate: null, date: { gte: now } }],
  });

  // Past query uses desc ordering and take: 12
  assert.deepEqual(calls[1].orderBy, { date: "desc" });
  assert.equal(calls[1].take, 12);
  assert.deepEqual(calls[1].where, {
    isPublished: true,
    OR: [{ endDate: { lte: now } }, { endDate: null, date: { lt: now } }],
  });
});

test("getSafeTeamImageSrc accepts root-relative and http(s) URLs and rejects unsafe schemes", () => {
  assert.equal(getSafeTeamImageSrc("/images/team.jpg"), "/images/team.jpg");
  assert.equal(getSafeTeamImageSrc("https://cdn.example.com/a.png"), "https://cdn.example.com/a.png");
  assert.equal(getSafeTeamImageSrc("http://cdn.example.com/a.png"), "http://cdn.example.com/a.png");
  assert.equal(getSafeTeamImageSrc("javascript:alert(1)"), null);
  assert.equal(getSafeTeamImageSrc("   "), null);
  assert.equal(getSafeTeamImageSrc(null), null);
});
