import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import type { LedgerEntryInput } from "@/schemas/ledger";
import type { LedgerDashboardData } from "@/types/ledger";
import {
  assembleLedgerDashboard,
  donationToLedgerRow,
  manualToLedgerRow,
} from "@/logic/ledger-aggregation";
import {
  getIstDateParts,
  ledgerEntryDateToUtc,
  ledgerPeriodBounds,
  parseLedgerFilters,
} from "@/logic/ledger-utils";

function isRecordNotFound(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";
}

function donationWindowWhere(start: Date, end: Date): Prisma.DonationWhereInput {
  return {
    status: "COMPLETED",
    currency: "INR",
    OR: [
      { paidAt: { gte: start, lt: end } },
      { paidAt: null, createdAt: { gte: start, lt: end } },
    ],
  };
}

async function fetchLedgerSources(start: Date, end: Date) {
  return Promise.all([
    prisma.ledgerEntry.findMany({
      where: { currency: "INR", entryDate: { gte: start, lt: end } },
      orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
      select: { id: true, type: true, entryDate: true, title: true, category: true, reference: true, notes: true, amount: true },
    }),
    prisma.donation.findMany({
      where: donationWindowWhere(start, end),
      orderBy: [{ paidAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      select: {
        id: true, receiptNumber: true, donorName: true, purpose: true,
        paymentReference: true, razorpayPaymentId: true, razorpayOrderId: true,
        amount: true, paidAt: true, createdAt: true, notes: true,
      },
    }),
    prisma.ledgerEntry.findMany({ distinct: ["category"], select: { category: true } }),
    prisma.ledgerEntry.aggregate({ _min: { entryDate: true }, _max: { entryDate: true } }),
    prisma.donation.aggregate({
      where: { status: "COMPLETED", currency: "INR" },
      _min: { paidAt: true, createdAt: true },
      _max: { paidAt: true, createdAt: true },
    }),
  ]);
}

function collectBoundaryYears(
  entryBounds: { _min: { entryDate: Date | null }; _max: { entryDate: Date | null } },
  donationBounds: {
    _min: { paidAt: Date | null; createdAt: Date | null };
    _max: { paidAt: Date | null; createdAt: Date | null };
  },
): number[] {
  const dates = [
    entryBounds._min.entryDate,
    entryBounds._max.entryDate,
    donationBounds._min.paidAt,
    donationBounds._min.createdAt,
    donationBounds._max.paidAt,
    donationBounds._max.createdAt,
  ];
  return dates.filter((d): d is Date => Boolean(d)).map((d) => getIstDateParts(d).year);
}

/** Query ledger entries and completed donations across the 5-year chart window. */
export async function getLedgerDashboardData(
  params: Record<string, string | undefined>,
): Promise<LedgerDashboardData> {
  const currentYear = getIstDateParts().year;
  const filters = parseLedgerFilters(params, currentYear);
  const { start } = ledgerPeriodBounds(filters.year - 4, null);
  const { end } = ledgerPeriodBounds(filters.year, null);
  const [manualEntries, donations, categoryRows, entryBounds, donationBounds] =
    await fetchLedgerSources(start, end);
  const allRows = [
    ...manualEntries.map(manualToLedgerRow),
    ...donations.map(donationToLedgerRow),
  ];
  return assembleLedgerDashboard({
    filters,
    allRows,
    extraYears: collectBoundaryYears(entryBounds, donationBounds),
    existingCategories: categoryRows.map((c) => c.category),
    currentYear,
  });
}

export async function createLedgerEntry(
  input: LedgerEntryInput,
  user: { id: string; name?: string | null },
) {
  const entry = await prisma.ledgerEntry.create({
    data: {
      type: input.type,
      entryDate: ledgerEntryDateToUtc(input.entryDate),
      title: input.title,
      category: input.category,
      amount: input.amount,
      currency: "INR",
      reference: input.reference,
      notes: input.notes,
      createdByUserId: user.id,
      createdByName: user.name || null,
    },
    select: { id: true, type: true, entryDate: true, title: true, category: true, reference: true, notes: true, amount: true },
  });
  return manualToLedgerRow(entry);
}

export async function updateLedgerEntry(id: string, input: LedgerEntryInput) {
  if (id.startsWith("donation:")) return { locked: true as const };
  try {
    const entry = await prisma.ledgerEntry.update({
      where: { id },
      data: {
        type: input.type,
        entryDate: ledgerEntryDateToUtc(input.entryDate),
        title: input.title,
        category: input.category,
        amount: input.amount,
        reference: input.reference,
        notes: input.notes,
      },
      select: { id: true, type: true, entryDate: true, title: true, category: true, reference: true, notes: true, amount: true },
    });
    return { row: manualToLedgerRow(entry) };
  } catch (error) {
    if (isRecordNotFound(error)) return { notFound: true as const };
    throw error;
  }
}

export async function deleteLedgerEntry(id: string) {
  if (id.startsWith("donation:")) return { locked: true as const };
  try {
    await prisma.ledgerEntry.delete({ where: { id } });
    return { deleted: true as const };
  } catch (error) {
    if (isRecordNotFound(error)) return { notFound: true as const };
    throw error;
  }
}
