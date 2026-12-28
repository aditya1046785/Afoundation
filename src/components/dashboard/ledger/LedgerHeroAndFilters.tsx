"use client";

import { Filter, Loader2, RotateCcw } from "lucide-react";
import { LEDGER_MONTH_LABELS, type LedgerFilters, type LedgerTypeFilter } from "@/types/ledger";

interface LedgerHeroAndFiltersProps {
  availableYears: number[];
  categories: string[];
  filters: LedgerFilters;
  loading: boolean;
  onChange: (next: LedgerFilters) => void;
  onApply: () => void;
  onReset: () => void;
}

const controlClass =
  "h-9 rounded-lg border border-white/25 bg-white px-2.5 text-xs font-medium text-[#023727] shadow-sm focus:border-[#e9f0da] focus:outline-none focus:ring-2 focus:ring-[#e9f0da]/50";

export function LedgerHeroAndFilters({
  availableYears,
  categories,
  filters,
  loading,
  onChange,
  onApply,
  onReset,
}: LedgerHeroAndFiltersProps) {
  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    onApply();
  }

  return (
    <section className="rounded-2xl border border-[#0e3f2f] bg-gradient-to-br from-[#023727] via-[#134736] to-[#1f624c] p-5 text-white shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="max-w-xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-100/75">
            NGO Finance
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight sm:text-3xl">
            Income &amp; Expenditure
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/80 sm:text-sm">
            All donations are recorded automatically. Add grants, CSR income or any expense to keep the books balanced.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by year"
            className={controlClass}
            value={filters.year}
            onChange={(e) => onChange({ ...filters, year: Number(e.target.value) })}
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          <select
            aria-label="Filter by period"
            className={controlClass}
            value={filters.month ?? ""}
            onChange={(e) => onChange({ ...filters, month: e.target.value ? Number(e.target.value) : null })}
          >
            <option value="">Whole year</option>
            {LEDGER_MONTH_LABELS.map((label, idx) => (
              <option key={label} value={idx + 1}>{label}</option>
            ))}
          </select>

          <select
            aria-label="Filter by entry type"
            className={controlClass}
            value={filters.type}
            onChange={(e) => onChange({ ...filters, type: e.target.value as LedgerTypeFilter })}
          >
            <option value="ALL">All types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
            <option value="DONATION">Donations</option>
          </select>

          <select
            aria-label="Filter by category"
            className={`${controlClass} max-w-[160px]`}
            value={filters.category}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <input
            type="text"
            aria-label="Search title or reference"
            placeholder="Search title / reference"
            className={`${controlClass} w-44 placeholder:text-neutral-400`}
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
          />

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#e9f0da] px-3.5 text-xs font-semibold text-[#023727] shadow-sm transition-colors hover:bg-white disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Filter className="h-3.5 w-3.5" />}
            Apply
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={loading}
            title="Reset filters"
            aria-label="Reset filters"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </section>
  );
}
