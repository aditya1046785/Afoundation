import assert from "node:assert/strict";
import test from "node:test";
import { getExportDatasetMeta, isExportAllowedForRole } from "../src/logic/admin-export-datasets";
import { formatExportCell } from "../src/logic/export-formatters";
import {
  assembleLedgerDashboard,
  computeExpenseBreakdown,
  computeLedgerSummary,
  computeMonthlySeries,
  computeYearlyOverview,
  donationToLedgerRow,
  manualToLedgerRow,
} from "../src/logic/ledger-aggregation";
import {
  formatDateInputIst,
  getIstDateParts,
  isLedgerStaff,
  ledgerEntryDateToUtc,
  ledgerPeriodBounds,
  parseLedgerFilters,
} from "../src/logic/ledger-utils";
import { ledgerEntrySchema } from "../src/schemas/ledger";

test("IST date helpers prevent UTC calendar day shift", () => {
  const saved = ledgerEntryDateToUtc("2026-12-27");
  assert.equal(formatDateInputIst(saved), "2026-12-27");
  assert.deepEqual(getIstDateParts(saved), { year: 2026, month: 12, day: 27 });
  // 2026-12-31T20:00:00Z is 2027-01-01 01:30 IST
  assert.deepEqual(getIstDateParts(new Date("2026-12-31T20:00:00.000Z")), { year: 2027, month: 1, day: 1 });
  const yearBounds = ledgerPeriodBounds(2026, null);
  assert.equal(yearBounds.start.toISOString(), "2025-12-31T18:30:00.000Z");
  assert.equal(yearBounds.end.toISOString(), "2026-12-31T18:30:00.000Z");
  const decBounds = ledgerPeriodBounds(2026, 12);
  assert.equal(decBounds.start.toISOString(), "2026-11-30T18:30:00.000Z");
  assert.equal(decBounds.end.toISOString(), "2026-12-31T18:30:00.000Z");
});

test("parseLedgerFilters validates bounds and normalizes defaults", () => {
  const parsed = parseLedgerFilters({ year: "2025", month: "12", type: "expense", category: "CSR Funding", search: "  bill  " }, 2026);
  assert.deepEqual(parsed, { year: 2025, month: 12, type: "EXPENSE", category: "CSR Funding", search: "bill" });
  const fallback = parseLedgerFilters({ year: "99", month: "13", type: "bad", category: "all" }, 2026);
  assert.deepEqual(fallback, { year: 2026, month: null, type: "ALL", category: "", search: "" });
});

test("ledgerEntrySchema accepts valid entries and rejects invalid dates or amounts", () => {
  const valid = ledgerEntrySchema.safeParse({
    type: "EXPENSE", entryDate: "2026-12-27", title: " School kits ",
    category: "School Kits & Education", amount: "10000", reference: "  ", notes: "AGM approved",
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.title, "School kits");
    assert.equal(valid.data.amount, 10000);
    assert.equal(valid.data.reference, null);
  }
  assert.equal(ledgerEntrySchema.safeParse({ type: "INCOME", entryDate: "2026-02-30", title: "Bad", category: "Grant", amount: 100 }).success, false);
  assert.equal(ledgerEntrySchema.safeParse({ type: "INCOME", entryDate: "2026-12-27", title: "Zero", category: "Grant", amount: 0 }).success, false);
});

test("donations are locked and combined with manual entries in summary and charts", () => {
  const manualIncome = manualToLedgerRow({
    id: "m1", type: "INCOME", entryDate: ledgerEntryDateToUtc("2026-12-27"),
    title: "CSR Grant", category: "Membership Fees", reference: "UTR-1", notes: null, amount: 500000,
  });
  const manualExpense1 = manualToLedgerRow({
    id: "m2", type: "EXPENSE", entryDate: ledgerEntryDateToUtc("2026-12-20"),
    title: "School kits", category: "CSR Funding", reference: "BILL-1", notes: null, amount: 75000,
  });
  const manualExpense2 = manualToLedgerRow({
    id: "m3", type: "EXPENSE", entryDate: ledgerEntryDateToUtc("2025-11-10"),
    title: "Rent", category: "Office & Rent", reference: "BILL-2", notes: null, amount: 25000,
  });
  const donation = donationToLedgerRow({
    id: "d1", receiptNumber: "DON-2026-00001", donorName: "Asha", purpose: "Education",
    paymentReference: "pay_123", razorpayPaymentId: null, razorpayOrderId: null, amount: 25000,
    paidAt: ledgerEntryDateToUtc("2026-11-05"), createdAt: ledgerEntryDateToUtc("2026-11-05"), notes: null,
  });

  assert.equal(donation.locked, true);
  assert.equal(donation.id, "donation:d1");
  assert.equal(manualIncome.locked, false);

  const summary = computeLedgerSummary([manualIncome, manualExpense1, donation]);
  assert.deepEqual(summary, {
    totalIncome: 525000,
    totalExpenses: 75000,
    balance: 450000,
    donationsReceived: 25000,
    manualIncome: 500000,
    entryCount: 3,
  });

  const monthly = computeMonthlySeries([manualIncome, manualExpense1, donation]);
  assert.equal(monthly.length, 12);
  assert.equal(monthly[10].income, 25000);
  assert.equal(monthly[11].income, 500000);
  assert.equal(monthly[11].expense, 75000);

  const breakdown = computeExpenseBreakdown([manualExpense1, manualExpense2]);
  assert.deepEqual(breakdown, [
    { category: "CSR Funding", amount: 75000, percentage: 75 },
    { category: "Office & Rent", amount: 25000, percentage: 25 },
  ]);

  const yearly = computeYearlyOverview([manualIncome, manualExpense1, manualExpense2, donation], 2026);
  assert.equal(yearly.length, 5);
  assert.equal(yearly[0].year, 2022);
  assert.deepEqual(yearly[3], { year: 2025, income: 0, expense: 25000, net: -25000 });
  assert.deepEqual(yearly[4], { year: 2026, income: 525000, expense: 75000, net: 450000 });

  // Active filters also drive monthly and yearly charts
  const filtered = assembleLedgerDashboard({
    filters: { year: 2026, month: 12, type: "EXPENSE", category: "", search: "" },
    allRows: [manualIncome, manualExpense1, manualExpense2, donation],
    extraYears: [],
    existingCategories: ["Custom Grant"],
    currentYear: 2026,
  });
  assert.equal(filtered.summary.totalIncome, 0);
  assert.equal(filtered.summary.totalExpenses, 75000);
  assert.equal(filtered.monthlySeries[11].income, 0);
  assert.equal(filtered.monthlySeries[11].expense, 75000);
  assert.equal(filtered.yearlyOverview[3].expense, 25000);
  assert.equal(filtered.yearlyOverview[4].income, 0);
  assert.ok(filtered.categories.includes("Custom Grant"));
});

test("staff access, export registry and negative currency formatting work cleanly", () => {
  assert.equal(isLedgerStaff("SUPER_ADMIN"), true);
  assert.equal(isLedgerStaff("ADMIN"), true);
  assert.equal(isLedgerStaff("MANAGER"), true);
  assert.equal(isLedgerStaff("MEMBER"), false);
  assert.equal(isLedgerStaff(null), false);

  const meta = getExportDatasetMeta("finance_ledger");
  assert.ok(meta);
  assert.equal(isExportAllowedForRole(meta, "MANAGER"), true);
  assert.equal(isExportAllowedForRole(meta, "MEMBER"), false);

  assert.equal(formatExportCell(-10000, { key: "amount", label: "Amount", type: "currency" }, false), "-₹10,000");
  assert.equal(formatExportCell(-10000, { key: "amount", label: "Amount", type: "currency" }, true), "-INR 10,000");
});
