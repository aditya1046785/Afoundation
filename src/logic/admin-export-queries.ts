import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { resolveBenefitFilter } from "@/logic/donations";
import { getExportDatasetMeta, isExportAllowedForRole } from "@/logic/admin-export-datasets";
import { queryFinanceLedger } from "@/logic/admin-export-ledger";
import {
  queryCertificates,
  queryEventParticipants,
  queryIDCards,
  queryMessages,
  queryPartners,
} from "@/logic/admin-export-entities";
import {
  buildCreatedDateRange,
  queryReferralsLeaderboard,
  queryReferralsMembers,
  queryReferralsPayments,
} from "@/logic/admin-export-referrals";
import type { ExportDatasetPayload, ExportFilterParams, ExportSummaryItem } from "@/types/admin-export";

const MAX_EXPORT_ROWS = 10000;

function formatInr(amount: number): string {
  return `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

async function queryDonations(filters: ExportFilterParams, appliedFilters: string[]) {
  const isAll = filters.scope === "all";
  const benefit = !isAll && filters.benefit ? filters.benefit : "all";
  const { where: benefitWhere } = resolveBenefitFilter(benefit);
  if (benefit !== "all") appliedFilters.push(`80G: ${benefit}`);

  const dateRange = buildCreatedDateRange(filters.dateFrom, filters.dateTo);
  const where: Prisma.DonationWhereInput = { ...benefitWhere, ...(dateRange ? { createdAt: dateRange } : {}) };

  const [items, totalCount, completedAgg] = await Promise.all([
    prisma.donation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: MAX_EXPORT_ROWS,
      select: {
        receiptNumber: true, donorName: true, donorEmail: true, donorPhone: true,
        amount: true, purpose: true, wants80G: true, donorPAN: true,
        status: true, source: true, createdAt: true,
      },
    }),
    prisma.donation.count({ where }),
    prisma.donation.aggregate({ where: { ...where, status: "COMPLETED" }, _sum: { amount: true }, _count: { id: true } }),
  ]);

  const rows = items.map((d) => ({
    receiptNumber: d.receiptNumber,
    donorName: d.donorName,
    donorEmail: d.donorEmail,
    donorPhone: d.donorPhone || "—",
    amount: d.amount,
    purpose: d.purpose || "General",
    wants80G: d.wants80G === true ? "Wants 80G" : d.wants80G === false ? "No 80G" : "Unspecified",
    donorPAN: d.donorPAN || "—",
    status: PAYMENT_STATUS_LABELS[d.status as keyof typeof PAYMENT_STATUS_LABELS] || d.status,
    source: d.source,
    createdAt: d.createdAt,
  }));

  const summary: ExportSummaryItem[] = [
    { label: "Total Records", value: String(totalCount) },
    { label: "Completed", value: String(completedAgg._count.id) },
    { label: "Total Completed Amount", value: formatInr(completedAgg._sum.amount || 0) },
  ];
  return { rows, totalCount, truncated: totalCount > MAX_EXPORT_ROWS, summary };
}

async function queryReceipts(filters: ExportFilterParams, appliedFilters: string[]) {
  const isAll = filters.scope === "all";
  const where: Prisma.DonationWhereInput = {};
  if (!isAll && filters.search) {
    appliedFilters.push(`Search: "${filters.search}"`);
    where.OR = [
      { donorName: { contains: filters.search, mode: "insensitive" } },
      { donorEmail: { contains: filters.search, mode: "insensitive" } },
      { receiptNumber: { contains: filters.search, mode: "insensitive" } },
      { razorpayPaymentId: { contains: filters.search, mode: "insensitive" } },
    ];
  }
  if (!isAll && filters.source && ["ONLINE", "OFFLINE", "MANUAL"].includes(filters.source)) {
    appliedFilters.push(`Source: ${filters.source}`);
    where.source = filters.source as Prisma.EnumDonationSourceFilter;
  }
  const dateRange = buildCreatedDateRange(filters.dateFrom, filters.dateTo);
  if (dateRange) where.createdAt = dateRange;

  const [items, totalCount, agg] = await Promise.all([
    prisma.donation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: MAX_EXPORT_ROWS,
      select: {
        receiptNumber: true, donorName: true, donorEmail: true, donorPhone: true,
        amount: true, source: true, paymentMode: true, paymentReference: true,
        razorpayPaymentId: true, razorpayOrderId: true, status: true, paidAt: true, createdAt: true,
        referrerMember: { select: { memberId: true } },
      },
    }),
    prisma.donation.count({ where }),
    prisma.donation.aggregate({ where: { ...where, status: "COMPLETED" }, _sum: { amount: true } }),
  ]);

  const rows = items.map((r) => ({
    receiptNumber: r.receiptNumber,
    donorName: r.donorName,
    donorEmail: r.donorEmail,
    donorPhone: r.donorPhone || "—",
    amount: r.amount,
    source: r.source,
    paymentMode: r.paymentMode || "—",
    paymentReference: r.paymentReference || r.razorpayPaymentId || r.razorpayOrderId || "—",
    status: PAYMENT_STATUS_LABELS[r.status as keyof typeof PAYMENT_STATUS_LABELS] || r.status,
    referralCode: r.referrerMember?.memberId || "—",
    paidAt: r.paidAt || r.createdAt,
  }));

  return {
    rows,
    totalCount,
    truncated: totalCount > MAX_EXPORT_ROWS,
    summary: [
      { label: "Total Receipts", value: String(totalCount) },
      { label: "Completed Total", value: formatInr(agg._sum.amount || 0) },
    ],
  };
}

async function queryMembers(filters: ExportFilterParams, pendingOnly: boolean, appliedFilters: string[]) {
  const isAll = filters.scope === "all";
  const where: Prisma.MemberWhereInput = {};
  if (pendingOnly) {
    where.isApproved = false;
    where.user = { isActive: true };
    appliedFilters.push("Queue: Pending Approvals");
  } else if (!isAll) {
    if (filters.isApproved === "true" || filters.isApproved === "false") {
      where.isApproved = filters.isApproved === "true";
      appliedFilters.push(`Approval: ${filters.isApproved === "true" ? "Approved" : "Pending"}`);
    }
    if (filters.membershipType && filters.membershipType !== "all") {
      where.membershipType = filters.membershipType as Prisma.EnumMembershipTypeFilter;
      appliedFilters.push(`Type: ${filters.membershipType}`);
    }
  }
  if (!isAll && filters.search) {
    appliedFilters.push(`Search: "${filters.search}"`);
    where.OR = [
      { user: { name: { contains: filters.search, mode: "insensitive" } } },
      { user: { email: { contains: filters.search, mode: "insensitive" } } },
      { memberId: { contains: filters.search, mode: "insensitive" } },
    ];
  }
  const dateRange = buildCreatedDateRange(filters.dateFrom, filters.dateTo);
  if (dateRange) where.createdAt = dateRange;

  const [items, totalCount] = await Promise.all([
    prisma.member.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: MAX_EXPORT_ROWS,
      select: {
        memberId: true, membershipType: true, city: true, state: true, isApproved: true, createdAt: true,
        user: { select: { name: true, email: true, phone: true, position: true, isActive: true } },
      },
    }),
    prisma.member.count({ where }),
  ]);

  const rows = items.map((m) => ({
    memberId: m.memberId,
    name: m.user?.name || "N/A",
    email: m.user?.email || "—",
    phone: m.user?.phone || "—",
    membershipType: m.membershipType,
    position: m.user?.position || "—",
    city: m.city || "—",
    state: m.state || "—",
    approvalStatus: m.isApproved ? "Approved" : m.user?.isActive === false ? "Rejected" : "Pending",
    isActive: m.user?.isActive ?? true,
    createdAt: m.createdAt,
  }));

  return {
    rows,
    totalCount,
    truncated: totalCount > MAX_EXPORT_ROWS,
    summary: [{ label: "Total Members", value: String(totalCount) }],
  };
}

export async function exportAdminDataset(input: {
  dataset: string;
  role: string;
  filters: ExportFilterParams;
}): Promise<{ status: number; error?: string; data?: ExportDatasetPayload }> {
  const meta = getExportDatasetMeta(input.dataset);
  if (!meta) return { status: 404, error: "Unknown export dataset" };
  if (!isExportAllowedForRole(meta, input.role)) return { status: 403, error: "Forbidden" };

  const appliedFilters: string[] = [];
  if (input.filters.dateFrom || input.filters.dateTo) {
    appliedFilters.push(`Period: ${input.filters.dateFrom || "Start"} to ${input.filters.dateTo || "Today"}`);
  }

  let result: { rows: Record<string, unknown>[]; totalCount?: number; truncated: boolean; summary: ExportSummaryItem[]; titleOverride?: string };

  if (meta.id === "donations") result = await queryDonations(input.filters, appliedFilters);
  else if (meta.id === "receipts") result = await queryReceipts(input.filters, appliedFilters);
  else if (meta.id === "members") result = await queryMembers(input.filters, false, appliedFilters);
  else if (meta.id === "pending_members") result = await queryMembers(input.filters, true, appliedFilters);
  else if (meta.id === "certificates") result = await queryCertificates(input.filters);
  else if (meta.id === "id_cards") result = await queryIDCards(input.filters);
  else if (meta.id === "referrals_leaderboard") result = await queryReferralsLeaderboard();
  else if (meta.id === "referrals_payments") result = await queryReferralsPayments(input.filters.dateFrom, input.filters.dateTo);
  else if (meta.id === "referrals_members") result = await queryReferralsMembers(input.filters.dateFrom, input.filters.dateTo);
  else if (meta.id === "messages") result = await queryMessages(input.filters);
  else if (meta.id === "partner_applications") result = await queryPartners(input.filters, appliedFilters);
  else if (meta.id === "finance_ledger") result = await queryFinanceLedger(input.filters, appliedFilters);
  else {
    if (!input.filters.eventId) return { status: 400, error: "Missing eventId parameter" };
    result = await queryEventParticipants(input.filters.eventId);
  }

  return {
    status: 200,
    data: {
      dataset: meta.id,
      defaultTitle: result.titleOverride || meta.defaultTitle,
      subtitle: meta.subtitle,
      totalCount: result.totalCount ?? result.rows.length,
      truncated: result.truncated,
      columns: meta.columns,
      rows: result.rows,
      summary: result.summary,
      appliedFilters,
    },
  };
}
