"use client";

import { useLedger } from "@/hooks/useLedger";
import type { LedgerDashboardData, LedgerRow } from "@/types/ledger";
import { LedgerChartsRow } from "./LedgerChartsRow";
import { LedgerEntryForm } from "./LedgerEntryForm";
import { LedgerHeroAndFilters } from "./LedgerHeroAndFilters";
import { LedgerSummaryCards } from "./LedgerSummaryCards";
import { LedgerTable } from "./LedgerTable";

export function LedgerClient({ initialData }: { initialData: LedgerDashboardData }) {
  const ledger = useLedger(initialData);

  function handleEdit(row: LedgerRow) {
    ledger.setEditingRow(row);
    document.getElementById("ledger-entry-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-5">
      <LedgerHeroAndFilters
        availableYears={ledger.data.availableYears}
        categories={ledger.data.categories}
        filters={ledger.draftFilters}
        loading={ledger.loading}
        onChange={ledger.setDraftFilters}
        onApply={() => ledger.applyFilters()}
        onReset={ledger.resetFilters}
      />

      <LedgerSummaryCards summary={ledger.data.summary} filters={ledger.data.filters} />

      <LedgerChartsRow
        year={ledger.data.filters.year}
        activeMonth={ledger.data.filters.month}
        monthlySeries={ledger.data.monthlySeries}
        expenseBreakdown={ledger.data.expenseBreakdown}
        yearlyOverview={ledger.data.yearlyOverview}
        onSelectMonth={(month) => ledger.applyFilters({ ...ledger.data.filters, month })}
        onSelectYear={(year) => ledger.applyFilters({ ...ledger.data.filters, year })}
      />

      <LedgerEntryForm
        key={ledger.editingRow?.id ?? "new"}
        todayIst={ledger.todayIst}
        filters={ledger.data.filters}
        editingRow={ledger.editingRow}
        submitting={ledger.submitting}
        onSave={ledger.saveEntry}
        onCancelEdit={() => ledger.setEditingRow(null)}
      />

      <LedgerTable
        rows={ledger.data.rows}
        filters={ledger.data.filters}
        deletingId={ledger.deletingId}
        onEdit={handleEdit}
        onDelete={ledger.deleteEntry}
      />
    </div>
  );
}
