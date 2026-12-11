import prisma from "@/lib/prisma";
import { APP_URL } from "@/lib/constants";

/** Build donate and register referral URLs for a member code. */
export function buildReferralLinks(memberId: string) {
  const encoded = encodeURIComponent(memberId);
  return {
    referralLink: `${APP_URL}/donate?ref=${encoded}`,
    registerLink: `${APP_URL}/register?ref=${encoded}`,
  };
}

async function fetchAdminReferralRecords() {
  return Promise.all([
    prisma.donation.groupBy({
      by: ["referrerMemberId"],
      where: { referrerMemberId: { not: null }, status: "COMPLETED" },
      _sum: { amount: true },
      _count: { _all: true },
      orderBy: { _sum: { amount: "desc" } },
    }),
    prisma.donation.findMany({
      where: { referrerMemberId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        referrerMember: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
    }),
    prisma.member.findMany({
      where: { referredByMemberId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        user: { select: { name: true, email: true } },
        referredByMember: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
    } as any),
  ]);
}

/** Query referral rankings, full-status donation ledger, and referred members for admin view. */
export async function getAdminReferralsSummary() {
  const [grouped, details, memberReferrals] = await fetchAdminReferralRecords();
  const referrerIds = grouped
    .map((row) => row.referrerMemberId)
    .filter((id): id is string => Boolean(id));

  const referrers = referrerIds.length
    ? await prisma.member.findMany({
        where: { id: { in: referrerIds } },
        include: { user: { select: { name: true, email: true } } },
      })
    : [];

  const referrerMap = new Map(referrers.map((member) => [member.id, member]));
  const totalReferredAmount = grouped.reduce((sum, row) => sum + (row._sum.amount || 0), 0);
  const totalReferredPayments = grouped.reduce((sum, row) => sum + row._count._all, 0);
  const totalMemberReferrals = memberReferrals.length;
  const uniqueMemberReferrers = new Set(
    (memberReferrals as any[]).map((member: any) => member.referredByMemberId),
  ).size;

  return {
    grouped,
    details,
    memberReferrals: memberReferrals as any[],
    referrerMap,
    totalReferredAmount,
    totalReferredPayments,
    totalMemberReferrals,
    uniqueMemberReferrers,
  };
}

async function fetchMemberWithReferrals(userId: string) {
  return prisma.member.findFirst({
    where: { userId },
    include: {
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
        take: 100,
      },
    },
  } as any) as Promise<any>;
}

/** Query referral links, referred members, and own/referred donations for a member. */
export async function getMemberReferralsSummary(userId: string) {
  const member = await fetchMemberWithReferrals(userId);
  if (!member) return null;

  const [selfDonations, referredDonations, selfAgg, referredAgg] = await Promise.all([
    prisma.donation.findMany({
      where: { memberId: member.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.donation.findMany({
      where: { referrerMemberId: member.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.donation.aggregate({
      where: { memberId: member.id, status: "COMPLETED" },
      _sum: { amount: true },
    }),
    prisma.donation.aggregate({
      where: { referrerMemberId: member.id, status: "COMPLETED" },
      _sum: { amount: true },
    }),
  ]);

  const { referralLink, registerLink } = buildReferralLinks(member.memberId);

  return {
    member,
    selfDonations,
    referredDonations,
    selfCompletedAmount: selfAgg._sum.amount || 0,
    referredCompletedAmount: referredAgg._sum.amount || 0,
    referralLink,
    registerLink,
  };
}
