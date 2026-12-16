import assert from "node:assert/strict";
import { test } from "node:test";
import prisma from "../lib/prisma";
import {
  computeOverviewWindow,
  getAdminOverviewData,
  parseOverviewDays,
} from "../src/logic/admin-overview";

test("parseOverviewDays and computeOverviewWindow preserve UTC day boundaries", () => {
  assert.equal(parseOverviewDays(undefined), 30);
  assert.equal(parseOverviewDays("90"), 90);
  assert.equal(parseOverviewDays("365"), 365);
  assert.equal(parseOverviewDays("7"), 30);

  const now = new Date("2026-12-11T10:15:00.000Z");
  const win = computeOverviewWindow(30, now);
  assert.equal(win.end.toISOString(), "2026-12-12T00:00:00.000Z");
  assert.equal(win.start.toISOString(), "2026-11-12T00:00:00.000Z");
  assert.equal(win.previousStart.toISOString(), "2026-10-13T00:00:00.000Z");
});

test("getAdminOverviewData preserves INR filters, active-pending check and partner role gating", async (t) => {
  const memberCountArgs: Array<unknown> = [];
  const donationAggArgs: Array<unknown> = [];
  let partnerCalls = 0;

  const orig = {
    memberCount: prisma.member.count,
    donationAggregate: prisma.donation.aggregate,
    certificateCount: prisma.certificate.count,
    contactCount: prisma.contactMessage.count,
    autopayCount: prisma.autopaySubscription.count,
    partnerCount: prisma.partnerApplication.count,
    queryRaw: prisma.$queryRaw,
    campaignFindMany: prisma.crowdfundingCampaign.findMany,
    eventFindMany: prisma.event.findMany,
    memberFindMany: prisma.member.findMany,
    donationFindMany: prisma.donation.findMany,
  };
  t.after(() => {
    prisma.member.count = orig.memberCount;
    prisma.donation.aggregate = orig.donationAggregate;
    prisma.certificate.count = orig.certificateCount;
    prisma.contactMessage.count = orig.contactCount;
    prisma.autopaySubscription.count = orig.autopayCount;
    prisma.partnerApplication.count = orig.partnerCount;
    prisma.$queryRaw = orig.queryRaw;
    prisma.crowdfundingCampaign.findMany = orig.campaignFindMany;
    prisma.event.findMany = orig.eventFindMany;
    prisma.member.findMany = orig.memberFindMany;
    prisma.donation.findMany = orig.donationFindMany;
  });

  prisma.member.count = (async (args: unknown) => {
    memberCountArgs.push(args);
    return 5;
  }) as unknown as typeof orig.memberCount;
  prisma.donation.aggregate = (async (args: unknown) => {
    donationAggArgs.push(args);
    return { _sum: { amount: 1200 } };
  }) as unknown as typeof orig.donationAggregate;
  prisma.certificate.count = (async () => 2) as unknown as typeof orig.certificateCount;
  prisma.contactMessage.count = (async () => 1) as unknown as typeof orig.contactCount;
  prisma.autopaySubscription.count = (async () => 3) as unknown as typeof orig.autopayCount;
  prisma.partnerApplication.count = (async () => {
    partnerCalls += 1;
    return 4;
  }) as unknown as typeof orig.partnerCount;
  prisma.$queryRaw = (async () => []) as unknown as typeof orig.queryRaw;
  prisma.crowdfundingCampaign.findMany = (async () => []) as unknown as typeof orig.campaignFindMany;
  prisma.event.findMany = (async () => []) as unknown as typeof orig.eventFindMany;
  prisma.member.findMany = (async () => []) as unknown as typeof orig.memberFindMany;
  prisma.donation.findMany = (async () => []) as unknown as typeof orig.donationFindMany;

  const adminData = await getAdminOverviewData({ range: "90", userName: "Asha Rao", userRole: "ADMIN" });
  assert.equal(adminData.days, 90);
  assert.equal(adminData.name, "Asha");
  assert.equal(adminData.partners, 4);
  assert.equal(partnerCalls, 1);
  assert.deepEqual((memberCountArgs[1] as Record<string, unknown>).where, {
    isApproved: false,
    user: { isActive: true },
  });
  for (const arg of donationAggArgs) {
    assert.equal(((arg as Record<string, Record<string, unknown>>).where).currency, "INR");
    assert.equal(((arg as Record<string, Record<string, unknown>>).where).status, "COMPLETED");
  }

  const managerData = await getAdminOverviewData({ range: "30", userName: null, userRole: "MANAGER" });
  assert.equal(managerData.partners, null);
  assert.equal(managerData.name, "there");
  assert.equal(partnerCalls, 1);
});
