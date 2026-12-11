import prisma from "@/lib/prisma";
import { getMemberForUser } from "@/logic/members";

export async function getMemberApprovalStatus(userId: string) {
  return getMemberForUser(prisma, userId, {
    where: { userId },
    select: { isApproved: true },
  });
}

export async function getMemberDashboardSummary(userId: string) {
  const member = await getMemberForUser(prisma, userId, {
    where: { userId },
    include: {
      user: true,
      referredByMember: {
        include: {
          user: { select: { name: true, email: true } },
        },
      },
      referredMembers: {
        include: {
          user: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      donations: { where: { status: "COMPLETED" }, orderBy: { paidAt: "desc" }, take: 3 },
      certificates: { orderBy: { createdAt: "desc" }, take: 3 },
    },
  });
  if (!member) return null;

  const [totalDonated, certCount, activeIdCard] = await Promise.all([
    prisma.donation.aggregate({
      where: { memberId: member.id, status: "COMPLETED" },
      _sum: { amount: true },
    }),
    prisma.certificate.count({ where: { memberId: member.id } }),
    prisma.iDCard.findFirst({ where: { memberId: member.id, isActive: true } }),
  ]);

  return {
    member,
    totalDonatedAmount: totalDonated._sum.amount || 0,
    certCount,
    hasActiveIdCard: Boolean(activeIdCard),
  };
}

export async function getMemberDonationsPageData(userId: string) {
  const member = await getMemberForUser(prisma, userId, {
    where: { userId },
    select: { id: true },
  });
  if (!member) return null;

  const [donations, totalDonated] = await Promise.all([
    prisma.donation.findMany({
      where: { memberId: member.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.donation.aggregate({
      where: { memberId: member.id, status: "COMPLETED" },
      _sum: { amount: true },
    }),
  ]);

  return {
    donations,
    totalDonatedAmount: totalDonated._sum.amount || 0,
  };
}

export async function getMemberCertificatesPageData(userId: string) {
  const member = await getMemberForUser(prisma, userId, {
    where: { userId },
    include: { user: { select: { name: true } } },
  });
  if (!member) return null;

  const certs = await prisma.certificate.findMany({
    where: { memberId: member.id },
    orderBy: { createdAt: "desc" },
  });

  return { member, certs };
}
