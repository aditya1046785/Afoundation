import prisma from "@/lib/prisma";
import type { ExportSummaryItem } from "@/types/admin-export";

const MAX_EXPORT_ROWS = 10000;

function formatInr(amount: number): string {
  return `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

export function buildCreatedDateRange(dateFrom?: string, dateTo?: string) {
  const range: { gte?: Date; lte?: Date } = {};
  if (dateFrom) {
    const start = new Date(`${dateFrom}T00:00:00.000+05:30`);
    if (!Number.isNaN(start.getTime())) range.gte = start;
  }
  if (dateTo) {
    const end = new Date(`${dateTo}T23:59:59.999+05:30`);
    if (!Number.isNaN(end.getTime())) range.lte = end;
  }
  return Object.keys(range).length > 0 ? range : undefined;
}

export async function queryReferralsLeaderboard(): Promise<{
  rows: Record<string, unknown>[];
  summary: ExportSummaryItem[];
  truncated: boolean;
}> {
  const grouped = await prisma.donation.groupBy({
    by: ["referrerMemberId"],
    where: { status: "COMPLETED", referrerMemberId: { not: null } },
    _sum: { amount: true },
    _count: { id: true },
    orderBy: { _sum: { amount: "desc" } },
  });

  const ids = grouped.map((g) => g.referrerMemberId).filter((id): id is string => Boolean(id));
  const referrers = await prisma.member.findMany({
    where: { id: { in: ids } },
    select: { id: true, memberId: true, user: { select: { name: true, email: true } } },
  });
  const map = new Map(referrers.map((r) => [r.id, r]));

  const rows = grouped.slice(0, MAX_EXPORT_ROWS).map((g, idx) => {
    const ref = g.referrerMemberId ? map.get(g.referrerMemberId) : undefined;
    return {
      rank: idx + 1,
      referrerName: ref?.user?.name || "Unknown",
      referrerCode: ref?.memberId || "—",
      referrerEmail: ref?.user?.email || "—",
      paymentCount: g._count.id,
      totalAmount: g._sum.amount || 0,
    };
  });

  const totalAmount = rows.reduce((sum, r) => sum + Number(r.totalAmount || 0), 0);
  const totalPayments = rows.reduce((sum, r) => sum + Number(r.paymentCount || 0), 0);

  return {
    rows,
    truncated: grouped.length > MAX_EXPORT_ROWS,
    summary: [
      { label: "Total Referrers", value: String(rows.length) },
      { label: "Referred Payments", value: String(totalPayments) },
      { label: "Total Raised", value: formatInr(totalAmount) },
    ],
  };
}

export async function queryReferralsPayments(dateFrom?: string, dateTo?: string): Promise<{
  rows: Record<string, unknown>[];
  summary: ExportSummaryItem[];
  truncated: boolean;
}> {
  const dateRange = buildCreatedDateRange(dateFrom, dateTo);
  const where = {
    status: "COMPLETED" as const,
    referrerMemberId: { not: null },
    ...(dateRange ? { paidAt: dateRange } : {}),
  };

  const [items, totalCount, agg] = await Promise.all([
    prisma.donation.findMany({
      where,
      orderBy: { paidAt: "desc" },
      take: MAX_EXPORT_ROWS,
      select: {
        receiptNumber: true,
        donorName: true,
        donorEmail: true,
        amount: true,
        paidAt: true,
        createdAt: true,
        referrerMember: { select: { memberId: true, user: { select: { name: true } } } },
      },
    }),
    prisma.donation.count({ where }),
    prisma.donation.aggregate({ where, _sum: { amount: true } }),
  ]);

  const rows = items.map((d) => ({
    receiptNumber: d.receiptNumber,
    donorName: d.donorName,
    donorEmail: d.donorEmail,
    referrerName: d.referrerMember?.user?.name || "Unknown",
    referrerCode: d.referrerMember?.memberId || "—",
    amount: d.amount,
    paidAt: d.paidAt || d.createdAt,
  }));

  return {
    rows,
    truncated: totalCount > MAX_EXPORT_ROWS,
    summary: [
      { label: "Total Records", value: String(totalCount) },
      { label: "Total Referred Amount", value: formatInr(agg._sum.amount || 0) },
    ],
  };
}

export async function queryReferralsMembers(dateFrom?: string, dateTo?: string): Promise<{
  rows: Record<string, unknown>[];
  summary: ExportSummaryItem[];
  truncated: boolean;
}> {
  const dateRange = buildCreatedDateRange(dateFrom, dateTo);
  const where = {
    referredByMemberId: { not: null },
    ...(dateRange ? { createdAt: dateRange } : {}),
  };

  const [items, totalCount] = await Promise.all([
    prisma.member.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: MAX_EXPORT_ROWS,
      select: {
        memberId: true,
        isApproved: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
        referredByMember: { select: { memberId: true, user: { select: { name: true } } } },
      },
    }),
    prisma.member.count({ where }),
  ]);

  const rows = items.map((m) => ({
    memberId: m.memberId,
    memberName: m.user?.name || "Unknown",
    memberEmail: m.user?.email || "—",
    referrerName: m.referredByMember?.user?.name || "Unknown",
    referrerCode: m.referredByMember?.memberId || "—",
    status: m.isApproved ? "Approved" : "Pending",
    createdAt: m.createdAt,
  }));

  return {
    rows,
    truncated: totalCount > MAX_EXPORT_ROWS,
    summary: [{ label: "Referred Members", value: String(totalCount) }],
  };
}
