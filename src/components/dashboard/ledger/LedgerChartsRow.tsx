"use client";

import { BarChart3, PieChart, TrendingUp } from "lucide-react";
import { formatCompactInr, formatSignedInr } from "@/hooks/useLedger";
import type { LedgerCategoryBreakdown, LedgerMonthlyPoint, LedgerYearlyPoint } from "@/types/ledger";

interface LedgerChartsRowProps {
  year: number;
  activeMonth: number | null;
  monthlySeries: LedgerMonthlyPoint[];
  expenseBreakdown: LedgerCategoryBreakdown[];
  yearlyOverview: LedgerYearlyPoint[];
  onSelectMonth: (month: number | null) => void;
  onSelectYear: (year: number) => void;
}

function MonthlyChartCard({
  year,
  activeMonth,
  series,
  onSelectMonth,
}: {
  year: number;
  activeMonth: number | null;
  series: LedgerMonthlyPoint[];
  onSelectMonth: (month: number | null) => void;
}) {
  const maxValue = Math.max(1, ...series.map((p) => Math.max(p.income, p.expense)));

  return (
    <div className="flex flex-col rounded-2xl border border-[#dfe6da] bg-white p-5 shadow-sm xl:col-span-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e9f0da] text-[#023727]">
            <BarChart3 className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-semibold text-[#023727]">Monthly income vs expense · {year}</h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-neutral-600">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#247a59]" />Income</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#c25e1a]" />Expense</span>
        </div>
      </div>

      <div className="relative mt-5 flex h-44 items-end gap-1.5 border-b border-[#dfe6da] px-1 pt-4">
        <div className="pointer-events-none absolute inset-x-0 top-1/4 border-t border-dashed border-[#eef2ea]" />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[#eef2ea]" />
        <div className="pointer-events-none absolute inset-x-0 top-3/4 border-t border-dashed border-[#eef2ea]" />

        {series.map((point) => {
          const incomePct = point.income > 0 ? Math.max(4, Math.round((point.income / maxValue) * 100)) : 0;
          const expensePct = point.expense > 0 ? Math.max(4, Math.round((point.expense / maxValue) * 100)) : 0;
          const selected = activeMonth === point.month;
          const tip = `${point.label} ${year} — Income: ${formatSignedInr(point.income)} | Expense: ${formatSignedInr(point.expense)}`;
          return (
            <button
              key={point.month}
              type="button"
              title={tip}
              onClick={() => onSelectMonth(selected ? null : point.month)}
              className={`group relative z-10 flex h-full flex-1 flex-col items-center justify-end rounded-t-md transition-colors ${selected ? "bg-[#e9f0da]/70" : "hover:bg-[#f4f6f0]"}`}
            >
              <div className="flex h-full w-full items-end justify-center gap-0.5 px-0.5">
                <span className="w-2 rounded-t bg-[#247a59] transition-all sm:w-2.5" style={{ height: `${incomePct}%` }} />
                <span className="w-2 rounded-t bg-[#c25e1a] transition-all sm:w-2.5" style={{ height: `${expensePct}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex items-center gap-1.5 px-1">
        {series.map((point) => (
          <span
            key={point.month}
            className={`flex-1 text-center text-[10px] font-medium ${activeMonth === point.month ? "text-[#023727] font-bold" : "text-neutral-500"}`}
          >
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function ExpenseBreakdownCard({ breakdown }: { breakdown: LedgerCategoryBreakdown[] }) {
  return (
    <div className="flex flex-col rounded-2xl border border-[#dfe6da] bg-white p-5 shadow-sm xl:col-span-4">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f4f6f0] text-[#023727]">
          <PieChart className="h-4 w-4" />
        </span>
        <h2 className="text-sm font-semibold text-[#023727]">Where the money went</h2>
      </div>
      <p className="mt-2 text-xs text-neutral-500">Expenses in the selected period</p>

      <div className="mt-4 space-y-3.5 overflow-y-auto max-h-48 pr-1">
        {breakdown.length === 0 ? (
          <p className="py-10 text-center text-xs text-neutral-400">No expenses recorded in this period.</p>
        ) : (
          breakdown.map((item) => (
            <div key={item.category}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-neutral-800">{item.category}</span>
                <span className="shrink-0 font-semibold text-[#023727]">{formatSignedInr(item.amount)}</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#eef2ea]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#023727] to-[#c25e1a]"
                  style={{ width: `${Math.min(100, Math.max(2, item.percentage))}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] font-medium text-neutral-400">{item.percentage}%</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function YearlyOverviewCard({
  activeYear,
  items,
  onSelectYear,
}: {
  activeYear: number;
  items: LedgerYearlyPoint[];
  onSelectYear: (year: number) => void;
}) {
  const maxValue = Math.max(1, ...items.map((y) => Math.max(y.income, y.expense)));

  return (
    <div className="flex flex-col rounded-2xl border border-[#dfe6da] bg-white p-5 shadow-sm xl:col-span-3">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e9f0da] text-[#023727]">
          <TrendingUp className="h-4 w-4" />
        </span>
        <h2 className="text-sm font-semibold text-[#023727]">Yearly overview</h2>
      </div>
      <p className="mt-2 text-xs text-neutral-500">Income and expenses by year</p>

      <div className="mt-4 flex flex-1 items-end justify-between gap-1.5 pt-2">
        {items.map((item) => {
          const active = item.year === activeYear;
          const incomePct = item.income > 0 ? Math.max(5, Math.round((item.income / maxValue) * 100)) : 2;
          const expensePct = item.expense > 0 ? Math.max(5, Math.round((item.expense / maxValue) * 100)) : 2;
          const tip = `${item.year} — Income: ${formatSignedInr(item.income)} | Expense: ${formatSignedInr(item.expense)} | Net: ${formatSignedInr(item.net)}`;
          return (
            <button
              key={item.year}
              type="button"
              title={tip}
              onClick={() => onSelectYear(item.year)}
              className={`flex flex-1 flex-col items-center rounded-xl border p-1.5 transition-colors ${active ? "border-[#194e3c]/40 bg-[#f4f6f0]" : "border-transparent hover:bg-[#f4f6f0]/60"}`}
            >
              <div className="flex h-28 w-full items-end justify-center gap-1">
                <span className="w-2 rounded-t bg-[#247a59]" style={{ height: `${incomePct}%` }} />
                <span className="w-2 rounded-t bg-[#c25e1a]" style={{ height: `${expensePct}%` }} />
              </div>
              <span className={`mt-2 text-[10px] font-semibold ${active ? "text-[#023727]" : "text-neutral-600"}`}>
                {item.year}
              </span>
              <span className="text-[10px] text-neutral-500">{formatCompactInr(item.net)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LedgerChartsRow(props: LedgerChartsRowProps) {
  return (
    <section aria-label="Financial charts" className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <MonthlyChartCard
        year={props.year}
        activeMonth={props.activeMonth}
        series={props.monthlySeries}
        onSelectMonth={props.onSelectMonth}
      />
      <ExpenseBreakdownCard breakdown={props.expenseBreakdown} />
      <YearlyOverviewCard
        activeYear={props.year}
        items={props.yearlyOverview}
        onSelectYear={props.onSelectYear}
      />
    </section>
  );
}
