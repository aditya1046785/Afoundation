"use client";

import { Heart, Scale, TrendingDown, TrendingUp } from "lucide-react";
import { buildPeriodLabel, formatSignedInr } from "@/hooks/useLedger";
import type { LedgerFilters, LedgerSummary } from "@/types/ledger";

interface LedgerSummaryCardsProps {
  summary: LedgerSummary;
  filters: LedgerFilters;
}

export function LedgerSummaryCards({ summary, filters }: LedgerSummaryCardsProps) {
  const periodLabel = buildPeriodLabel(filters.year, filters.month);
  const cards = [
    {
      label: `Total Income · ${periodLabel}`,
      value: formatSignedInr(summary.totalIncome),
      icon: TrendingUp,
      className: "from-[#176148] to-[#2e8564] border-[#1f6e52]",
    },
    {
      label: "Total expenses",
      value: formatSignedInr(summary.totalExpenses),
      icon: TrendingDown,
      className: "from-[#c25e1a] to-[#b8422b] border-[#a84623]",
    },
    {
      label: "Balance (income - expenses)",
      value: formatSignedInr(summary.balance),
      icon: Scale,
      className: "from-[#023727] to-[#1e5263] border-[#0c3f34]",
    },
    {
      label: "Donations received",
      value: formatSignedInr(summary.donationsReceived),
      icon: Heart,
      className: "from-[#8c3548] to-[#b04b5e] border-[#7f2f41]",
    },
  ];

  return (
    <section aria-label="Financial summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, className }) => (
        <div
          key={label}
          className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 text-white shadow-sm ${className}`}
        >
          <p className="relative z-10 text-2xl font-bold tracking-tight sm:text-[26px]">{value}</p>
          <p className="relative z-10 mt-1 text-xs font-medium text-white/80">{label}</p>
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -right-2 h-16 w-16 text-white/15"
            strokeWidth={1.6}
          />
        </div>
      ))}
    </section>
  );
}
