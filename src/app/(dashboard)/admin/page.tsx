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
    prisma.donation.findMany({
      where: {
        status: "COMPLETED",
        currency: "INR",
        paidAt: { gte: start, lte: now },
      },
      select: { amount: true, paidAt: true, source: true },
    }),
    prisma.member.findMany({
      where: { createdAt: { gte: start, lte: now } },
      select: { createdAt: true, isApproved: true },
    }),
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
  const step = days === 30 ? 1 : days === 90 ? 7 : 30;
  const series = Array.from({ length: Math.ceil(days / step) }, (_, i) => {
    const from = new Date(start.getTime() + i * step * 86400000);
    const until = new Date(
      Math.min(end.getTime(), from.getTime() + step * 86400000),
    );
    const fmt = (date: Date) =>
      date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      });
    return {
      label:
        step === 1
          ? fmt(from)
          : `${fmt(from)} – ${fmt(new Date(until.getTime() - 1))}`,
      donations: 0,
      approved: 0,
      pending: 0,
    };
  });
  for (const donation of donations) {
    if (donation.paidAt)
      series[
        Math.floor(
          (donation.paidAt.getTime() - start.getTime()) / (step * 86400000),
        )
      ].donations += donation.amount;
  }
  for (const member of members) {
    series[
      Math.floor(
        (member.createdAt.getTime() - start.getTime()) / (step * 86400000),
      )
    ][member.isApproved ? "approved" : "pending"]++;
  }
  const sources = ["ONLINE", "OFFLINE", "MANUAL"].map((source) => ({
    label: source[0] + source.slice(1).toLowerCase(),
    value: donations
      .filter((d) => d.source === source)
      .reduce((sum, d) => sum + d.amount, 0),
  }));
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
        periodDonations: donations.reduce((sum, d) => sum + d.amount, 0),
        donationCount: donations.length,
        previousDonations: previousDonations._sum.amount ?? 0,
        newMembers: members.length,
        previousMembers,
        series,
        sources,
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
