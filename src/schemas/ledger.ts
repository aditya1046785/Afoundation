import { z } from "zod";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export const ledgerEntrySchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  entryDate: z.string().refine(isValidCalendarDate, "Enter a valid date (YYYY-MM-DD)"),
  title: z.string().trim().min(1, "Title or purpose is required").max(160, "Title is too long"),
  category: z.string().trim().min(1, "Category is required").max(80, "Category is too long"),
  amount: z.coerce
    .number()
    .finite("Enter a valid amount")
    .positive("Amount must be greater than zero")
    .max(1_000_000_000, "Amount exceeds allowed limit"),
  reference: z
    .string()
    .trim()
    .max(120, "Reference is too long")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  notes: z
    .string()
    .trim()
    .max(2000, "Notes are too long")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export type LedgerEntryInput = z.infer<typeof ledgerEntrySchema>;
