"use client";

import { useState } from "react";
import { Check, Lightbulb, Loader2, Plus, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListExportButton } from "@/components/dashboard/ListExportButton";
import { categoriesForEntryType, formatDateInputIst } from "@/logic/ledger-utils";
import type { LedgerEntryPayload } from "@/hooks/useLedger";
import type { LedgerEntryDirection, LedgerFilters, LedgerRow } from "@/types/ledger";

interface LedgerEntryFormProps {
  todayIst: string;
  filters: LedgerFilters;
  editingRow: LedgerRow | null;
  submitting: boolean;
  onSave: (payload: LedgerEntryPayload) => Promise<boolean>;
  onCancelEdit: () => void;
}

const CHECKLIST_ITEMS = [
  "Donations appear automatically once completed in Donations.",
  "Record offline cash, bank grants and CSR receipts as Income.",
  "Add every bill as an Expense; attach the bill number as reference.",
  "Review the selected month before your board or AGM report.",
  "Filters also drive the monthly and yearly charts.",
];

const inputClass =
  "mt-1 h-9 w-full rounded-lg border border-[#d6ded0] bg-white px-3 text-sm text-neutral-800 focus:border-[#023727] focus:outline-none focus:ring-2 focus:ring-[#023727]/15";

function initialForm(todayIst: string, row: LedgerRow | null): LedgerEntryPayload {
  if (!row || row.type === "DONATION") {
    return { type: "EXPENSE", entryDate: todayIst, title: "", category: "", amount: 0, reference: "", notes: "" };
  }
  return {
    type: row.type,
    entryDate: formatDateInputIst(row.entryDate),
    title: row.title,
    category: row.category,
    amount: row.amount,
    reference: row.reference || "",
    notes: row.notes || "",
  };
}

export function LedgerEntryForm({
  todayIst,
  filters,
  editingRow,
  submitting,
  onSave,
  onCancelEdit,
}: LedgerEntryFormProps) {
  const [form, setForm] = useState<LedgerEntryPayload>(() => initialForm(todayIst, editingRow));
  const [amountInput, setAmountInput] = useState<string>(() => (editingRow ? String(editingRow.amount) : ""));
  const [error, setError] = useState<string | null>(null);

  const baseCategories = categoriesForEntryType(form.type);
  const categoryOptions = form.category && !baseCategories.includes(form.category)
    ? [form.category, ...baseCategories]
    : baseCategories;

  function handleTypeChange(nextType: LedgerEntryDirection) {
    setForm((prev) => ({ ...prev, type: nextType, category: "" }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const numericAmount = Number(amountInput);
    if (!form.title.trim()) return setError("Title or purpose is required.");
    if (!form.category) return setError("Please choose a category.");
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) return setError("Enter an amount greater than 0.");
    setError(null);
    const ok = await onSave({ ...form, amount: numericAmount });
    if (ok && !editingRow) {
      setForm(initialForm(todayIst, null));
      setAmountInput("");
    }
  }

  const hasActiveLedgerFilters = Boolean(filters.month || filters.type !== "ALL" || filters.category || filters.search);

  return (
    <section id="ledger-entry-form" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="rounded-2xl border border-[#dfe6da] bg-white p-5 shadow-sm lg:col-span-8">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#023727]" />
            <h2 className="text-sm font-semibold text-[#023727]">
              {editingRow ? "Edit manual entry" : "Add income or expense"}
            </h2>
          </div>
          {editingRow && (
            <button type="button" onClick={onCancelEdit} className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-800">
              <X className="h-3.5 w-3.5" /> Cancel edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <label className="block text-xs font-medium text-neutral-700">
              Type
              <select className={inputClass} value={form.type} onChange={(e) => handleTypeChange(e.target.value as LedgerEntryDirection)}>
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-neutral-700">
              Date
              <input type="date" required className={inputClass} value={form.entryDate} onChange={(e) => setForm({ ...form, entryDate: e.target.value })} />
            </label>
            <label className="block text-xs font-medium text-neutral-700">
              Title / purpose *
              <input type="text" required placeholder="e.g. School kits, CSR grant" className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label className="block text-xs font-medium text-neutral-700">
              Amount (₹) *
              <input type="number" required min="0.01" step="0.01" placeholder="0" className={inputClass} value={amountInput} onChange={(e) => setAmountInput(e.target.value)} />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-neutral-700">
              Category
              <select required className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="">Select</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-neutral-700">
              Reference / bill no.
              <input type="text" placeholder="Bill # / UTR / Cheque no." className={inputClass} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
            </label>
          </div>

          <label className="block text-xs font-medium text-neutral-700">
            Notes
            <textarea rows={2} placeholder="Optional remarks for board or AGM audit" className="mt-1 w-full rounded-lg border border-[#d6ded0] bg-white px-3 py-2 text-sm text-neutral-800 focus:border-[#023727] focus:outline-none focus:ring-2 focus:ring-[#023727]/15" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={submitting} className="bg-[#023727] text-white hover:bg-[#194e3c]">
              {submitting ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-1.5 h-3.5 w-3.5" />}
              {editingRow ? "Update entry" : "Save"}
            </Button>
          </div>
        </form>
      </div>

      <aside className="flex flex-col justify-between rounded-2xl border border-[#dfe6da] bg-white p-5 shadow-sm lg:col-span-4">
        <div>
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-[#b45309]" />
            <h2 className="text-sm font-semibold text-[#023727]">Finance checklist</h2>
          </div>
          <ul className="mt-4 space-y-2.5">
            {CHECKLIST_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-neutral-600">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#247a59]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#eef2ea] pt-4">
          <ListExportButton
            dataset="donations"
            label="Export donation ledger"
            className="gap-1.5 border-[#c25e1a] bg-[#c25e1a] text-white hover:bg-[#a84e13] hover:text-white"
          />
          <ListExportButton
            dataset="finance_ledger"
            label="Export full ledger"
            hasActiveFilters={hasActiveLedgerFilters}
            filters={{
              year: String(filters.year),
              month: filters.month ? String(filters.month) : undefined,
              ledgerType: filters.type !== "ALL" ? filters.type : undefined,
              category: filters.category || undefined,
              search: filters.search || undefined,
            }}
          />
        </div>
      </aside>
    </section>
  );
}
