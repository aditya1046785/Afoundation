import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { CERTIFICATE_LABELS } from "@/lib/constants";
import { getEventParticipants } from "@/logic/event-registrations";
import { buildCreatedDateRange } from "@/logic/admin-export-referrals";
import type { ExportFilterParams } from "@/types/admin-export";

const MAX_EXPORT_ROWS = 10000;

function formatInr(amount: number): string {
  return `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

export async function queryCertificates(filters: ExportFilterParams) {
  const dateRange = buildCreatedDateRange(filters.dateFrom, filters.dateTo);
  const where: Prisma.CertificateWhereInput = dateRange ? { issueDate: dateRange } : {};
  const [items, totalCount] = await Promise.all([
    prisma.certificate.findMany({
      where,
      orderBy: { issueDate: "desc" },
      take: MAX_EXPORT_ROWS,
      select: {
        certificateNo: true, title: true, type: true, issueDate: true,
        member: { select: { memberId: true, user: { select: { name: true } } } },
      },
    }),
    prisma.certificate.count({ where }),
  ]);
  const rows = items.map((c) => ({
    certificateNo: c.certificateNo,
    memberName: c.member?.user?.name || "N/A",
    memberId: c.member?.memberId || "—",
    title: c.title,
    type: CERTIFICATE_LABELS[c.type as keyof typeof CERTIFICATE_LABELS] || c.type,
    issueDate: c.issueDate,
  }));
  return { rows, totalCount, truncated: totalCount > MAX_EXPORT_ROWS, summary: [{ label: "Total Certificates", value: String(totalCount) }] };
}

export async function queryIDCards(filters: ExportFilterParams) {
  const dateRange = buildCreatedDateRange(filters.dateFrom, filters.dateTo);
  const where: Prisma.IDCardWhereInput = dateRange ? { createdAt: dateRange } : {};
  const [items, totalCount] = await Promise.all([
    prisma.iDCard.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: MAX_EXPORT_ROWS,
      select: {
        cardNumber: true, cardType: true, holderName: true, holderEmail: true,
        expiryDate: true, isActive: true, createdAt: true,
        member: { select: { memberId: true, user: { select: { name: true, email: true } } } },
      },
    }),
    prisma.iDCard.count({ where }),
  ]);
  const rows = items.map((c) => ({
    cardNumber: c.cardNumber,
    memberName: c.holderName || c.member?.user?.name || "N/A",
    memberEmail: c.holderEmail || c.member?.user?.email || "—",
    memberId: c.member?.memberId || c.cardType || "—",
    expiryDate: c.expiryDate,
    status: c.isActive ? "Active" : "Expired",
    createdAt: c.createdAt,
  }));
  return { rows, totalCount, truncated: totalCount > MAX_EXPORT_ROWS, summary: [{ label: "Total ID Cards", value: String(totalCount) }] };
}

export async function queryMessages(filters: ExportFilterParams) {
  const dateRange = buildCreatedDateRange(filters.dateFrom, filters.dateTo);
  const where: Prisma.ContactMessageWhereInput = dateRange ? { createdAt: dateRange } : {};
  const [items, totalCount] = await Promise.all([
    prisma.contactMessage.findMany({ where, orderBy: { createdAt: "desc" }, take: MAX_EXPORT_ROWS }),
    prisma.contactMessage.count({ where }),
  ]);
  const rows = items.map((m) => ({
    name: m.name,
    email: m.email,
    phone: m.phone || "—",
    subject: m.subject,
    message: m.message,
    status: m.isRead ? "Read" : "New",
    createdAt: m.createdAt,
  }));
  return { rows, totalCount, truncated: totalCount > MAX_EXPORT_ROWS, summary: [{ label: "Total Messages", value: String(totalCount) }] };
}

export async function queryPartners(filters: ExportFilterParams, appliedFilters: string[]) {
  const isAll = filters.scope === "all";
  const where: Prisma.PartnerApplicationWhereInput = {};
  if (!isAll && filters.partnerFilter && filters.partnerFilter !== "ALL") {
    appliedFilters.push(`Filter: ${filters.partnerFilter}`);
    if (filters.partnerFilter === "PAID") where.paymentId = { not: null };
    else if (filters.partnerFilter === "PENDING") where.status = "PENDING";
    else if (filters.partnerFilter === "AWAITING_PAYMENT") where.status = "AWAITING_PAYMENT";
  }
  const dateRange = buildCreatedDateRange(filters.dateFrom, filters.dateTo);
  if (dateRange) where.createdAt = dateRange;

  const [items, totalCount] = await Promise.all([
    prisma.partnerApplication.findMany({ where, orderBy: { createdAt: "desc" }, take: MAX_EXPORT_ROWS }),
    prisma.partnerApplication.count({ where }),
  ]);
  const rows = items.map((p) => ({
    name: p.name,
    email: p.email,
    phone: p.phone || "—",
    href: p.href,
    mode: p.mode,
    status: p.status,
    paymentId: p.paymentId || "—",
    createdAt: p.createdAt,
  }));
  return { rows, totalCount, truncated: totalCount > MAX_EXPORT_ROWS, summary: [{ label: "Total Applications", value: String(totalCount) }] };
}

export async function queryEventParticipants(eventId: string) {
  const [event, participants] = await Promise.all([
    prisma.event.findUnique({ where: { id: eventId }, select: { title: true } }),
    getEventParticipants(eventId),
  ]);
  const paidRows = participants.paid.map((p) => ({
    registrationType: "Paid",
    name: p.name,
    email: p.email || "—",
    phone: p.phone || "—",
    amount: p.amount || 0,
    createdAt: p.createdAt,
  }));
  const unpaidRows = participants.unpaid.map((p) => ({
    registrationType: "Form Only",
    name: p.name,
    email: p.email || "—",
    phone: p.phone || "—",
    amount: 0,
    createdAt: p.createdAt,
  }));
  const rows = [...paidRows, ...unpaidRows];
  const totalRaised = paidRows.reduce((s, r) => s + Number(r.amount || 0), 0);
  return {
    rows,
    totalCount: rows.length,
    truncated: false,
    titleOverride: event?.title ? `${event.title} — Participants` : undefined,
    summary: [
      { label: "Total Participants", value: String(rows.length) },
      { label: "Paid", value: String(paidRows.length) },
      { label: "Form Only", value: String(unpaidRows.length) },
      { label: "Total Raised", value: formatInr(totalRaised) },
    ],
  };
}
