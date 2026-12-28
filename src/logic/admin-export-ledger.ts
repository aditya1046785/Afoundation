import { getLedgerDashboardData } from "@/logic/ledger";
import { LEDGER_MONTH_LABELS } from "@/types/ledger";
import type { ExportFilterParams, ExportSummaryItem } from "@/types/admin-export";

const MAX_EXPORT_ROWS = 10000;

function formatInr(amount: number): string {
  return `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

/** Reuse ledger aggregation so combined CSV/Excel/PDF exports stay aligned with the UI. */
export async function queryFinanceLedger(
  filters: ExportFilterParams,
  appliedFilters: string[],
): Promise<{
  rows: Record<string, unknown>[];
  totalCount: number;
  truncated: boolean;
  summary: ExportSummaryItem[];
  titleOverride: string;
}> {
  const isAll = filters.scope === "all";
  const dashboard = await getLedgerDashboardData({
    year: filters.year,
    month: isAll ? undefined : filters.month,
    type: isAll ? undefined : filters.ledgerType,
    category: isAll ? undefined : filters.category,
    search: isAll ? undefined : filters.search,
  });

  const periodLabel = dashboard.filters.month
    ? `${LEDGER_MONTH_LABELS[dashboard.filters.month - 1]} ${dashboard.filters.year}`
    : String(dashboard.filters.year);
  appliedFilters.push(`Period: ${periodLabel}`);
  if (!isAll && dashboard.filters.type !== "ALL") appliedFilters.push(`Type: ${dashboard.filters.type}`);
  if (!isAll && dashboard.filters.category) appliedFilters.push(`Category: ${dashboard.filters.category}`);
  if (!isAll && dashboard.filters.search) appliedFilters.push(`Search: "${dashboard.filters.search}"`);

  const rows = dashboard.rows.slice(0, MAX_EXPORT_ROWS).map((row) => ({
    entryDate: row.entryDate,
    type: row.type === "DONATION" ? "Donation" : row.type === "INCOME" ? "Income" : "Expense",
    title: row.title,
    category: row.category,
    reference: row.reference || "—",
    source: row.locked ? "Donation (Locked)" : "Manual",
    amount: row.type === "EXPENSE" ? -row.amount : row.amount,
    notes: row.notes || "—",
  }));

  const summary: ExportSummaryItem[] = [
    { label: "Total Income", value: formatInr(dashboard.summary.totalIncome) },
    { label: "Total Expenses", value: formatInr(dashboard.summary.totalExpenses) },
    { label: "Net Balance", value: formatInr(dashboard.summary.balance) },
    { label: "Donations Included", value: formatInr(dashboard.summary.donationsReceived) },
  ];

  return {
    rows,
    totalCount: dashboard.rows.length,
    truncated: dashboard.rows.length > MAX_EXPORT_ROWS,
    summary,
    titleOverride: `Income & Expenditure Ledger (${periodLabel})`,
  };
}
