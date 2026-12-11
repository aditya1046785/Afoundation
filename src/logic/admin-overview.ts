import prisma from "@/lib/prisma";
import { buildDashboardSeries, type DailyDonation, type DailyMembers } from "@/lib/dashboard-series";
import type { OverviewData } from "@/src/types/admin-overview";

/** Parse overview range query param into supported day counts. */
export function parseOverviewDays(range?: string): 30 | 90 | 365 {
  if (range === "90") return 90;
  if (range === "365") return 365;
  return 30;
}

/** Compute UTC-aligned current and comparison period boundaries. */
export function computeOverviewWindow(days: number, now = new Date()) {
  const end = new Date(now);
  end.setUTCHours(24, 0, 0, 0);
  const start = new Date(end.getTime() - days * 86400000);
  const previousStart = new Date(start.getTime() - days * 86400000);
  return { now, end, start, previousStart };
}

function fetchOverviewCounts(now: Date, start: Date, previousStart: Date, canViewPartners: boolean) {
  return Promise.all([
    prisma.member.count({ where: { isApproved: true } }),
    prisma.member.count({ where: { isApproved: false, user: { isActive: true } } }),
    prisma.donation.aggregate({
      where: { status: "COMPLETED", currency: "INR" },
      _sum: { amount: true },
    }),
    prisma.certificate.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.donation.aggregate({
      where: { status: "COMPLETED", currency: "INR", paidAt: { gte: previousStart, lt: start } },
      _sum: { amount: true },
    }),
    prisma.member.count({ where: { createdAt: { gte: previousStart, lt: start } } }),
    prisma.autopaySubscription.count({ where: { status: "ACTIVE" } }),
    prisma.donation.aggregate({
      where: {
        status: "COMPLETED",
        currency: "INR",
        referrerMemberId: { not: null },
        paidAt: { gte: start, lte: now },
      },
      _sum: { amount: true },
    }),
    canViewPartners
      ? prisma.partnerApplication.count({ where: { status: "PENDING" } })
      : Promise.resolve(null),
  ]);
}

function fetchOverviewListsAndSeries(now: Date, start: Date) {
  return Promise.all([
    prisma.$queryRaw<DailyDonation[]>`
      SELECT DATE_TRUNC('day', "paidAt") AS day, source,
             SUM(amount)::float AS amount, COUNT(*)::int AS count
      FROM "Donation"
      WHERE status = 'COMPLETED' AND currency = 'INR'
        AND "paidAt" >= ${start} AND "paidAt" <= ${now}
      GROUP BY 1, 2
    `,
    prisma.$queryRaw<DailyMembers[]>`
      SELECT DATE_TRUNC('day', "createdAt") AS day, "isApproved", COUNT(*)::int AS count
      FROM "Member"
      WHERE "createdAt" >= ${start} AND "createdAt" <= ${now}
      GROUP BY 1, 2
    `,
    prisma.crowdfundingCampaign.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { id: true, title: true, raised: true, target: true, category: true },
    }),
    prisma.event.findMany({
      where: { isPublished: true, date: { gte: now } },
      orderBy: { date: "asc" },
      take: 3,
      select: {
        id: true,
        title: true,
        date: true,
        venue: true,
        _count: { select: { registrations: true } },
      },
    }),
    prisma.member.findMany({
      take: 4,
      orderBy: { createdAt: "desc" },
      select: { id: true, memberId: true, isApproved: true, user: { select: { name: true } } },
    }),
    prisma.donation.findMany({
      take: 4,
      where: { status: "COMPLETED", currency: "INR" },
      orderBy: { paidAt: { sort: "desc", nulls: "last" } },
      select: { id: true, donorName: true, amount: true, paidAt: true },
    }),
  ]);
}

/** Query and assemble all metrics, UTC series, and activity lists for the admin overview. */
export async function getAdminOverviewData(input: {
  range?: string;
  userName?: string | null;
  userRole?: string;
}): Promise<OverviewData> {
  const days = parseOverviewDays(input.range);
  const { now, start, previousStart } = computeOverviewWindow(days);
  const canViewPartners = ["SUPER_ADMIN", "ADMIN"].includes(input.userRole ?? "");

  const [counts, lists] = await Promise.all([
    fetchOverviewCounts(now, start, previousStart, canViewPartners),
    fetchOverviewListsAndSeries(now, start),
  ]);

  const [
    approved, pending, allDonations, certificates, unread,
    previousDonations, previousMembers, autopay, referrals, partners,
  ] = counts;
  const [donations, members, campaigns, events, recentMembers, recentDonations] = lists;
  const chart = buildDashboardSeries(days, start, donations, members);

  return {
    days,
    name: input.userName?.split(" ")[0] || "there",
    updatedAt: now.toISOString(),
    approved,
    pending,
    totalDonations: allDonations._sum.amount ?? 0,
    certificates,
    unread,
    partners,
    ...chart,
    previousDonations: previousDonations._sum.amount ?? 0,
    previousMembers,
    campaigns,
    events: events.map((e) => ({ ...e, date: e.date.toISOString(), registrations: e._count.registrations })),
    recentMembers: recentMembers.map((m) => ({ id: m.id, name: m.user.name, memberId: m.memberId, approved: m.isApproved })),
    recentDonations: recentDonations.map((d) => ({ ...d, paidAt: d.paidAt?.toISOString() ?? null })),
    autopay,
    referrals: referrals._sum.amount ?? 0,
  };
}
