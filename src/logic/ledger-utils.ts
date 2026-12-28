import {
  LEDGER_DONATION_CATEGORY,
  LEDGER_EXPENSE_CATEGORIES,
  LEDGER_INCOME_CATEGORIES,
  type LedgerEntryDirection,
  type LedgerFilters,
  type LedgerRow,
  type LedgerTypeFilter,
} from "@/types/ledger";

const IST_OFFSET = "+05:30";
const VALID_TYPES = new Set<LedgerTypeFilter>(["ALL", "INCOME", "EXPENSE", "DONATION"]);
const STAFF_ROLES = new Set(["SUPER_ADMIN", "ADMIN", "MANAGER"]);

const istDatePartsFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function isLedgerStaff(role?: string | null): boolean {
  return Boolean(role && STAFF_ROLES.has(role));
}

export function getIstDateParts(date: Date = new Date()): { year: number; month: number; day: number } {
  const parts = istDatePartsFmt.formatToParts(date);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? date.getUTCFullYear());
  const month = Number(parts.find((p) => p.type === "month")?.value ?? date.getUTCMonth() + 1);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? date.getUTCDate());
  return { year, month, day };
}

export function formatDateInputIst(date: Date | string = new Date()): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return formatDateInputIst(new Date());
  const { year, month, day } = getIstDateParts(d);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function ledgerEntryDateToUtc(dateStr: string): Date {
  // Noon IST (06:30 UTC) prevents calendar day shifts across IST and UTC.
  return new Date(`${dateStr}T12:00:00.000${IST_OFFSET}`);
}

export function ledgerPeriodBounds(year: number, month: number | null): { start: Date; end: Date } {
  if (month && month >= 1 && month <= 12) {
    const startMonth = String(month).padStart(2, "0");
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = String(month === 12 ? 1 : month + 1).padStart(2, "0");
    return {
      start: new Date(`${year}-${startMonth}-01T00:00:00.000${IST_OFFSET}`),
      end: new Date(`${nextYear}-${nextMonth}-01T00:00:00.000${IST_OFFSET}`),
    };
  }
  return {
    start: new Date(`${year}-01-01T00:00:00.000${IST_OFFSET}`),
    end: new Date(`${year + 1}-01-01T00:00:00.000${IST_OFFSET}`),
  };
}

export function parseLedgerFilters(
  params: Record<string, string | undefined>,
  defaultYear = getIstDateParts().year,
): LedgerFilters {
  const rawYear = Number(params.year);
  const year = Number.isInteger(rawYear) && rawYear >= 2000 && rawYear <= 2100 ? rawYear : defaultYear;
  const rawMonth = Number(params.month);
  const month = Number.isInteger(rawMonth) && rawMonth >= 1 && rawMonth <= 12 ? rawMonth : null;
  const rawType = (params.type || "ALL").toUpperCase() as LedgerTypeFilter;
  const type = VALID_TYPES.has(rawType) ? rawType : "ALL";
  const category = (params.category || "").trim();
  const normalizedCategory = category.toLowerCase() === "all" ? "" : category;
  const search = (params.search || "").trim().slice(0, 120);
  return { year, month, type, category: normalizedCategory, search };
}

export function categoriesForEntryType(type: LedgerEntryDirection): string[] {
  return type === "INCOME" ? [...LEDGER_INCOME_CATEGORIES] : [...LEDGER_EXPENSE_CATEGORIES];
}

export function buildAllLedgerCategories(existingCategories: string[] = []): string[] {
  const unique = new Set<string>([
    LEDGER_DONATION_CATEGORY,
    ...LEDGER_INCOME_CATEGORIES,
    ...LEDGER_EXPENSE_CATEGORIES,
  ]);
  for (const cat of existingCategories) {
    const trimmed = cat.trim();
    if (trimmed) unique.add(trimmed);
  }
  return Array.from(unique);
}

export function matchesLedgerRowFilters(row: LedgerRow, filters: LedgerFilters): boolean {
  if (filters.type !== "ALL" && row.type !== filters.type) return false;
  if (filters.category && row.category.toLowerCase() !== filters.category.toLowerCase()) return false;
  if (!filters.search) return true;
  const needle = filters.search.toLowerCase();
  const hay = [row.title, row.reference || "", row.category, row.notes || "", row.receiptNumber || ""];
  return hay.some((field) => field.toLowerCase().includes(needle));
}

export function formatLedgerErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}
