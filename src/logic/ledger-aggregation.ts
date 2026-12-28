import {
  LEDGER_DONATION_CATEGORY,
  LEDGER_MONTH_LABELS,
  type DonationLedgerProjection,
  type LedgerCategoryBreakdown,
  type LedgerDashboardData,
  type LedgerFilters,
  type LedgerMonthlyPoint,
  type LedgerRow,
  type LedgerSummary,
  type LedgerYearlyPoint,
  type ManualLedgerProjection,
} from "@/types/ledger";
import {
  buildAllLedgerCategories,
  getIstDateParts,
  matchesLedgerRowFilters,
} from "@/logic/ledger-utils";

export function manualToLedgerRow(entry: ManualLedgerProjection): LedgerRow {
  return {
    id: entry.id,
    source: "MANUAL",
    entryDate: entry.entryDate.toISOString(),
    type: entry.type,
    title: entry.title,
    category: entry.category,
    reference: entry.reference,
    notes: entry.notes,
    amount: entry.amount,
    locked: false,
  };
}

export function donationToLedgerRow(donation: DonationLedgerProjection): LedgerRow {
  const effectiveDate = donation.paidAt ?? donation.createdAt;
  const purpose = donation.purpose?.trim();
  const title = purpose ? `${donation.donorName} · ${purpose}` : donation.donorName;
  const reference =
    donation.paymentReference || donation.razorpayPaymentId || donation.receiptNumber || donation.razorpayOrderId;
  return {
    id: `donation:${donation.id}`,
    source: "DONATION",
    entryDate: effectiveDate.toISOString(),
    type: "DONATION",
    title,
    category: LEDGER_DONATION_CATEGORY,
    reference,
    notes: donation.notes,
    amount: donation.amount,
    receiptNumber: donation.receiptNumber,
    locked: true,
  };
}

export function computeLedgerSummary(rows: LedgerRow[]): LedgerSummary {
  let manualIncome = 0;
  let donationsReceived = 0;
  let totalExpenses = 0;
  for (const row of rows) {
    if (row.type === "DONATION") donationsReceived += row.amount;
    else if (row.type === "INCOME") manualIncome += row.amount;
    else totalExpenses += row.amount;
  }
  const totalIncome = manualIncome + donationsReceived;
  return {
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    donationsReceived,
    manualIncome,
    entryCount: rows.length,
  };
}

export function computeMonthlySeries(yearRows: LedgerRow[]): LedgerMonthlyPoint[] {
  const series: LedgerMonthlyPoint[] = LEDGER_MONTH_LABELS.map((label, idx) => ({
    month: idx + 1,
    label,
    income: 0,
    expense: 0,
  }));
  for (const row of yearRows) {
    const { month } = getIstDateParts(new Date(row.entryDate));
    const bucket = series[month - 1];
    if (!bucket) continue;
    if (row.type === "EXPENSE") bucket.expense += row.amount;
    else bucket.income += row.amount;
  }
  return series;
}

export function computeExpenseBreakdown(rows: LedgerRow[]): LedgerCategoryBreakdown[] {
  const totals = new Map<string, number>();
  let totalExpenses = 0;
  for (const row of rows) {
    if (row.type !== "EXPENSE") continue;
    totalExpenses += row.amount;
    totals.set(row.category, (totals.get(row.category) ?? 0) + row.amount);
  }
  return Array.from(totals.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function computeYearlyOverview(rows: LedgerRow[], selectedYear: number): LedgerYearlyPoint[] {
  const buckets = new Map<number, LedgerYearlyPoint>();
  for (let y = selectedYear - 4; y <= selectedYear; y += 1) {
    buckets.set(y, { year: y, income: 0, expense: 0, net: 0 });
  }
  for (const row of rows) {
    const { year } = getIstDateParts(new Date(row.entryDate));
    const bucket = buckets.get(year);
    if (!bucket) continue;
    if (row.type === "EXPENSE") bucket.expense += row.amount;
    else bucket.income += row.amount;
  }
  return Array.from(buckets.values()).map((b) => ({ ...b, net: b.income - b.expense }));
}

export function buildAvailableYears(
  extraYears: number[],
  selectedYear: number,
  currentYear = getIstDateParts().year,
): number[] {
  const years = new Set<number>([currentYear, selectedYear]);
  for (let y = selectedYear - 4; y <= selectedYear; y += 1) years.add(y);
  for (const y of extraYears) {
    if (Number.isInteger(y) && y >= 2000 && y <= 2100) years.add(y);
  }
  return Array.from(years).sort((a, b) => b - a);
}

export function assembleLedgerDashboard(input: {
  filters: LedgerFilters;
  allRows: LedgerRow[];
  extraYears: number[];
  existingCategories: string[];
  currentYear?: number;
}): LedgerDashboardData {
  const { filters, allRows } = input;
  const filteredRows = allRows.filter((row) => matchesLedgerRowFilters(row, filters));
  const yearRows = filteredRows.filter((row) => getIstDateParts(new Date(row.entryDate)).year === filters.year);
  const periodRows = filters.month
    ? yearRows.filter((row) => getIstDateParts(new Date(row.entryDate)).month === filters.month)
    : yearRows;
  const sortedRows = [...periodRows].sort(
    (a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime(),
  );
  const rowYears = allRows.map((row) => getIstDateParts(new Date(row.entryDate)).year);

  return {
    filters,
    availableYears: buildAvailableYears([...input.extraYears, ...rowYears], filters.year, input.currentYear),
    categories: buildAllLedgerCategories(input.existingCategories),
    summary: computeLedgerSummary(periodRows),
    monthlySeries: computeMonthlySeries(yearRows),
    expenseBreakdown: computeExpenseBreakdown(periodRows),
    yearlyOverview: computeYearlyOverview(filteredRows, filters.year),
    rows: sortedRows,
  };
}
