import assert from "node:assert/strict";
import { test } from "node:test";
import prisma from "../lib/prisma";
import { getAdminDonationsLedger, resolveBenefitFilter } from "../src/logic/donations";

process.env.RESEND_API_KEY ||= "re_test_key";

test("resolveBenefitFilter and getAdminDonationsLedger preserve 80G counts, totals and page clamping", async (t) => {
  assert.deepEqual(resolveBenefitFilter("yes"), { filter: "yes", where: { wants80G: true } });
  assert.deepEqual(resolveBenefitFilter("no"), { filter: "no", where: { wants80G: false } });
  assert.deepEqual(resolveBenefitFilter("unspecified"), { filter: "unspecified", where: { wants80G: null } });
  assert.deepEqual(resolveBenefitFilter("other"), { filter: "all", where: {} });

  const findManyArgs: Array<unknown> = [];
  const orig = {
    aggregate: prisma.donation.aggregate,
    count: prisma.donation.count,
    findMany: prisma.donation.findMany,
  };
  t.after(() => {
    prisma.donation.aggregate = orig.aggregate;
    prisma.donation.count = orig.count;
    prisma.donation.findMany = orig.findMany;
  });

  prisma.donation.aggregate = (async () => ({ _sum: { amount: 9500 } })) as unknown as typeof orig.aggregate;
  let countCall = 0;
  const counts = [10, 15, 7, 5, 3, 7];
  prisma.donation.count = (async () => counts[countCall++]) as unknown as typeof orig.count;
  prisma.donation.findMany = (async (args: unknown) => {
    findManyArgs.push(args);
    return [{ id: "d1" }];
  }) as unknown as typeof orig.findMany;

  const ledger = await getAdminDonationsLedger({ benefit: "yes", page: "99" });
  assert.equal(ledger.filter, "yes");
  assert.equal(ledger.totalAmount, 9500);
  assert.equal(ledger.completedCount, 10);
  assert.equal(ledger.totalRecords, 15);
  assert.equal(ledger.yesCount, 7);
  assert.equal(ledger.noCount, 5);
  assert.equal(ledger.unspecifiedCount, 3);
  assert.equal(ledger.totalPages, 1);
  assert.equal(ledger.page, 1);
  assert.deepEqual(findManyArgs[0], {
    where: { wants80G: true },
    orderBy: { createdAt: "desc" },
    skip: 0,
    take: 50,
  });
});

test("listIDCards and listCertificates preserve admin take=50 and ordering", async (t) => {
  const { listIDCards } = await import("../src/logic/id-card-issuance");
  const { listCertificates } = await import("../src/logic/certificate-issuance");
  const cardCalls: Array<unknown> = [];
  const certCalls: Array<unknown> = [];
  const orig = {
    idCardFindMany: prisma.iDCard.findMany,
    certFindMany: prisma.certificate.findMany,
    certCount: prisma.certificate.count,
  };
  t.after(() => {
    prisma.iDCard.findMany = orig.idCardFindMany;
    prisma.certificate.findMany = orig.certFindMany;
    prisma.certificate.count = orig.certCount;
  });

  prisma.iDCard.findMany = (async (args: unknown) => {
    cardCalls.push(args);
    return [];
  }) as unknown as typeof orig.idCardFindMany;
  prisma.certificate.findMany = (async (args: unknown) => {
    certCalls.push(args);
    return [];
  }) as unknown as typeof orig.certFindMany;
  prisma.certificate.count = (async () => 0) as unknown as typeof orig.certCount;

  await listIDCards(null, 50);
  await listIDCards("m1");
  assert.equal((cardCalls[0] as Record<string, unknown>).take, 50);
  assert.deepEqual((cardCalls[0] as Record<string, unknown>).where, {});
  assert.equal("take" in (cardCalls[1] as Record<string, unknown>), false);
  assert.deepEqual((cardCalls[1] as Record<string, unknown>).where, { memberId: "m1" });

  await listCertificates(null, 1, 50, 0);
  assert.equal((certCalls[0] as Record<string, unknown>).take, 50);
  assert.equal((certCalls[0] as Record<string, unknown>).skip, 0);
  assert.deepEqual((certCalls[0] as Record<string, unknown>).where, {});
});
