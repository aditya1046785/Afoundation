import { buildDashboardSeries, type DailyDonation, type DailyMembers } from "@/lib/dashboard-series";
import { Metadata } from "next";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AdminOverview } from "@/src/components/dashboard/overview/AdminOverview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Admin Dashboard | Nirashray Foundation",
};

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const session = await auth();
  if (
    !session?.user ||
    !["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(session.user.role)
  )
    redirect("/login");
  const params = await searchParams;
  const days = params.range === "90" ? 90 : params.range === "365" ? 365 : 30;
  const now = new Date();
  const end = new Date(now);
  end.setUTCHours(24, 0, 0, 0);
  const start = new Date(end.getTime() - days * 86400000);
  const previousStart = new Date(start.getTime() - days * 86400000);
  const canViewPartners = ["SUPER_ADMIN", "ADMIN"].includes(
    session?.user.role ?? "",
  );
  const [
    approved,
    pending,
    allDonations,
    certificates,
    unread,
    donations,
    members,
    previousDonations,
    previousMembers,
    campaigns,
    events,
    recentMembers,
    recentDonations,
    autopay,
    referrals,
    partners,
  ] = await Promise.all([
    prisma.member.count({ where: { isApproved: true } }),
    prisma.member.count({ where: { isApproved: false, user: { isActive: true } } }),
    prisma.donation.aggregate({
      where: { status: "COMPLETED", currency: "INR" },
      _sum: { amount: true },
    }),
    prisma.certificate.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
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
    prisma.donation.aggregate({
      where: {
        status: "COMPLETED",
        currency: "INR",
        paidAt: { gte: previousStart, lt: start },
      },
      _sum: { amount: true },
    }),
    prisma.member.count({
      where: { createdAt: { gte: previousStart, lt: start } },
    }),
    prisma.crowdfundingCampaign.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: {
        id: true,
        title: true,
        raised: true,
        target: true,
        category: true,
      },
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
      select: {
        id: true,
        memberId: true,
        isApproved: true,
        user: { select: { name: true } },
      },
    }),
    prisma.donation.findMany({
      take: 4,
      where: { status: "COMPLETED", currency: "INR" },
      orderBy: { paidAt: { sort: "desc", nulls: "last" } },
      select: { id: true, donorName: true, amount: true, paidAt: true },
    }),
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
  const chart = buildDashboardSeries(days, start, donations, members);
  return (
    <AdminOverview
      key={days}
      data={{
        days,
        name: session?.user.name?.split(" ")[0] || "there",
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
        events: events.map((e) => ({
          ...e,
          date: e.date.toISOString(),
          registrations: e._count.registrations,
        })),
        recentMembers: recentMembers.map((m) => ({
          id: m.id,
          name: m.user.name,
          memberId: m.memberId,
          approved: m.isApproved,
        })),
        recentDonations: recentDonations.map((d) => ({
          ...d,
          paidAt: d.paidAt?.toISOString() ?? null,
        })),
        autopay,
        referrals: referrals._sum.amount ?? 0,
      }}
    />
  );
}
