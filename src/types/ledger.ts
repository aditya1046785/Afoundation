export type LedgerTypeFilter = "ALL" | "INCOME" | "EXPENSE" | "DONATION";
export type LedgerEntryDirection = "INCOME" | "EXPENSE";
export type LedgerRowType = "INCOME" | "EXPENSE" | "DONATION";

export const LEDGER_MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export const LEDGER_INCOME_CATEGORIES = [
  "Grant",
  "CSR Grant",
  "Membership Fees",
  "Event Sponsorship",
  "Government Aid",
  "Interest Income",
  "Offline Collection",
  "Other Income",
] as const;

export const LEDGER_EXPENSE_CATEGORIES = [
  "CSR Funding",
  "Program Delivery",
  "School Kits & Education",
  "Food & Relief",
  "Medical Aid",
  "Events & Camps",
  "Salaries & Stipends",
  "Office & Rent",
  "Utilities & Internet",
  "Travel & Logistics",
  "Printing & Marketing",
  "Bank & Payment Fees",
  "Legal & Audit",
  "Other Expense",
] as const;

export const LEDGER_DONATION_CATEGORY = "Donation";

export interface LedgerFilters {
  year: number;
  month: number | null;
  type: LedgerTypeFilter;
  category: string;
  search: string;
}

export interface LedgerRow {
  id: string;
  source: "MANUAL" | "DONATION";
  entryDate: string;
  type: LedgerRowType;
  title: string;
  category: string;
  reference: string | null;
  notes: string | null;
  amount: number;
  receiptNumber?: string;
  locked: boolean;
}

export interface LedgerSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  donationsReceived: number;
  manualIncome: number;
  entryCount: number;
}

export interface LedgerMonthlyPoint {
  month: number;
  label: string;
  income: number;
  expense: number;
}

export interface LedgerCategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

export interface LedgerYearlyPoint {
  year: number;
  income: number;
  expense: number;
  net: number;
}

export interface LedgerDashboardData {
  filters: LedgerFilters;
  availableYears: number[];
  categories: string[];
  summary: LedgerSummary;
  monthlySeries: LedgerMonthlyPoint[];
  expenseBreakdown: LedgerCategoryBreakdown[];
  yearlyOverview: LedgerYearlyPoint[];
  rows: LedgerRow[];
}

export interface ManualLedgerProjection {
  id: string;
  type: LedgerEntryDirection;
  entryDate: Date;
  title: string;
  category: string;
  reference: string | null;
  notes: string | null;
  amount: number;
}

export interface DonationLedgerProjection {
  id: string;
  receiptNumber: string;
  donorName: string;
  purpose: string | null;
  paymentReference: string | null;
  razorpayPaymentId: string | null;
  razorpayOrderId: string | null;
  amount: number;
  paidAt: Date | null;
  createdAt: Date;
  notes: string | null;
}
