import assert from "node:assert/strict";
import { test } from "node:test";
import prisma from "../lib/prisma";
import { APP_URL } from "../lib/constants";
import {
  buildReferralLinks,
  getAdminReferralsSummary,
  getMemberReferralsSummary,
} from "../src/logic/referral-screens";

test("buildReferralLinks encodes member codes into donate and register URLs", () => {
  const links = buildReferralLinks("MEM 01/A");
  assert.equal(links.referralLink, `${APP_URL}/donate?ref=MEM%2001%2FA`);
  assert.equal(links.registerLink, `${APP_URL}/register?ref=MEM%2001%2FA`);
});

test("getAdminReferralsSummary preserves completed-only totals, take=200 ledgers and unique referrers", async (t) => {
  const calls: Array<{ name: string; args: unknown }> = [];
  const orig = {
    donationGroupBy: prisma.donation.groupBy,
    donationFindMany: prisma.donation.findMany,
    memberFindMany: prisma.member.findMany,
  };
  t.after(() => {
    prisma.donation.groupBy = orig.donationGroupBy;
    prisma.donation.findMany = orig.donationFindMany;
    prisma.member.findMany = orig.memberFindMany;
  });

  prisma.donation.groupBy = (async (args: unknown) => {
    calls.push({ name: "donation.groupBy", args });
    return [
      { referrerMemberId: "m1", _sum: { amount: 1500 }, _count: { _all: 2 } },
      { referrerMemberId: "m2", _sum: { amount: 500 }, _count: { _all: 1 } },
    ];
  }) as unknown as typeof orig.donationGroupBy;

  prisma.donation.findMany = (async (args: unknown) => {
    calls.push({ name: "donation.findMany", args });
    return [{ id: "d1", status: "PENDING" }];
  }) as unknown as typeof orig.donationFindMany;

  let memberFindCount = 0;
  prisma.member.findMany = (async (args: unknown) => {
    memberFindCount += 1;
    calls.push({ name: "member.findMany", args });
    if (memberFindCount === 1) {
      return [
        { id: "rm1", referredByMemberId: "m1" },
        { id: "rm2", referredByMemberId: "m1" },
        { id: "rm3", referredByMemberId: "m2" },
      ];
    }
    return [
      { id: "m1", memberId: "MEM-1", user: { name: "Alice", email: "a@example.com" } },
      { id: "m2", memberId: "MEM-2", user: { name: "Bob", email: "b@example.com" } },
    ];
  }) as unknown as typeof orig.memberFindMany;

  const summary = await getAdminReferralsSummary();
  assert.equal(summary.totalReferredAmount, 2000);
  assert.equal(summary.totalReferredPayments, 3);
  assert.equal(summary.totalMemberReferrals, 3);
  assert.equal(summary.uniqueMemberReferrers, 2);
  assert.equal(summary.referrerMap.get("m1")?.memberId, "MEM-1");

  const groupArgs = calls[0].args as Record<string, unknown>;
  assert.deepEqual(groupArgs.where, { referrerMemberId: { not: null }, status: "COMPLETED" });
  const ledgerArgs = calls[1].args as Record<string, unknown>;
  assert.deepEqual(ledgerArgs.where, { referrerMemberId: { not: null } });
  assert.equal(ledgerArgs.take, 200);
  const regArgs = calls[2].args as Record<string, unknown>;
  assert.equal(regArgs.take, 200);
});

test("getMemberReferralsSummary preserves userId scope, take=100 lists and completed-only sums", async (t) => {
  const calls: Array<{ name: string; args: unknown }> = [];
  const orig = {
    memberFindFirst: prisma.member.findFirst,
    donationFindMany: prisma.donation.findMany,
    donationAggregate: prisma.donation.aggregate,
  };
  t.after(() => {
    prisma.member.findFirst = orig.memberFindFirst;
    prisma.donation.findMany = orig.donationFindMany;
    prisma.donation.aggregate = orig.donationAggregate;
  });

  let mockMember: Record<string, unknown> | null = {
    id: "m10",
    memberId: "MEM-10",
    referredMembers: [{ id: "rm1" }],
    referredByMember: null,
  };
  prisma.member.findFirst = (async (args: unknown) => {
    calls.push({ name: "member.findFirst", args });
    return mockMember;
  }) as unknown as typeof orig.memberFindFirst;
  prisma.donation.findMany = (async (args: unknown) => {
    calls.push({ name: "donation.findMany", args });
    return [{ id: "d1" }];
  }) as unknown as typeof orig.donationFindMany;
  prisma.donation.aggregate = (async (args: unknown) => {
    calls.push({ name: "donation.aggregate", args });
    return { _sum: { amount: 750 } };
  }) as unknown as typeof orig.donationAggregate;

  const result = await getMemberReferralsSummary("u10");
  assert.ok(result);
  assert.equal(result.selfCompletedAmount, 750);
  assert.equal(result.referredCompletedAmount, 750);
  assert.equal(result.referralLink, `${APP_URL}/donate?ref=MEM-10`);
  assert.equal(result.registerLink, `${APP_URL}/register?ref=MEM-10`);
  assert.equal((calls[1].args as Record<string, unknown>).take, 100);
  assert.equal((calls[2].args as Record<string, unknown>).take, 100);
  assert.deepEqual((calls[3].args as Record<string, unknown>).where, { memberId: "m10", status: "COMPLETED" });
  assert.deepEqual((calls[4].args as Record<string, unknown>).where, { referrerMemberId: "m10", status: "COMPLETED" });

  mockMember = null;
  assert.equal(await getMemberReferralsSummary("u10"), null);
});
