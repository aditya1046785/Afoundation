import assert from "node:assert/strict";
import { test } from "node:test";
import prisma from "../lib/prisma";
import {
  getMemberApprovalStatus,
  getMemberCertificatesPageData,
  getMemberDashboardSummary,
  getMemberDonationsPageData,
} from "../src/logic/member-screens";

test("member-screens helpers preserve userId scopes, limits and completed-donation filters", async (t) => {
  const calls: Array<{ name: string; args: unknown }> = [];
  const orig = {
    memberFindUnique: prisma.member.findUnique,
    donationAggregate: prisma.donation.aggregate,
    donationFindMany: prisma.donation.findMany,
    certificateCount: prisma.certificate.count,
    certificateFindMany: prisma.certificate.findMany,
    idCardFindFirst: prisma.iDCard.findFirst,
  };
  t.after(() => {
    prisma.member.findUnique = orig.memberFindUnique;
    prisma.donation.aggregate = orig.donationAggregate;
    prisma.donation.findMany = orig.donationFindMany;
    prisma.certificate.count = orig.certificateCount;
    prisma.certificate.findMany = orig.certificateFindMany;
    prisma.iDCard.findFirst = orig.idCardFindFirst;
  });

  let mockMember: Record<string, unknown> | null = { id: "m1", isApproved: true };
  prisma.member.findUnique = (async (args: unknown) => {
    calls.push({ name: "member.findUnique", args });
    return mockMember;
  }) as unknown as typeof orig.memberFindUnique;
  prisma.donation.aggregate = (async (args: unknown) => {
    calls.push({ name: "donation.aggregate", args });
    return { _sum: { amount: 2500 } };
  }) as unknown as typeof orig.donationAggregate;
  prisma.donation.findMany = (async (args: unknown) => {
    calls.push({ name: "donation.findMany", args });
    return [{ id: "d1" }];
  }) as unknown as typeof orig.donationFindMany;
  prisma.certificate.count = (async (args: unknown) => {
    calls.push({ name: "certificate.count", args });
    return 2;
  }) as unknown as typeof orig.certificateCount;
  prisma.certificate.findMany = (async (args: unknown) => {
    calls.push({ name: "certificate.findMany", args });
    return [{ id: "c1" }];
  }) as unknown as typeof orig.certificateFindMany;
  prisma.iDCard.findFirst = (async (args: unknown) => {
    calls.push({ name: "idCard.findFirst", args });
    return { id: "card1" };
  }) as unknown as typeof orig.idCardFindFirst;

  const approval = await getMemberApprovalStatus("u1");
  assert.deepEqual(approval, { id: "m1", isApproved: true });
  assert.deepEqual(calls[0].args, { where: { userId: "u1" }, select: { isApproved: true } });

  calls.length = 0;
  const dash = await getMemberDashboardSummary("u1");
  assert.equal(dash?.totalDonatedAmount, 2500);
  assert.equal(dash?.certCount, 2);
  assert.equal(dash?.hasActiveIdCard, true);
  assert.deepEqual(calls[1].args, { where: { memberId: "m1", status: "COMPLETED" }, _sum: { amount: true } });
  assert.deepEqual(calls[3].args, { where: { memberId: "m1", isActive: true } });

  calls.length = 0;
  const donations = await getMemberDonationsPageData("u1");
  assert.equal(donations?.donations.length, 1);
  assert.deepEqual(calls[1].args, { where: { memberId: "m1" }, orderBy: { createdAt: "desc" } });

  calls.length = 0;
  const certs = await getMemberCertificatesPageData("u1");
  assert.equal(certs?.certs.length, 1);
  assert.deepEqual(calls[1].args, { where: { memberId: "m1" }, orderBy: { createdAt: "desc" } });

  mockMember = null;
  assert.equal(await getMemberDashboardSummary("u1"), null);
  assert.equal(await getMemberDonationsPageData("u1"), null);
  assert.equal(await getMemberCertificatesPageData("u1"), null);
});
