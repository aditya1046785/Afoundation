"use client";

import Link from "next/link";
import { ListFilter, Lock, Pencil, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { buildPeriodLabel, formatSignedInr } from "@/hooks/useLedger";
import type { LedgerFilters, LedgerRow } from "@/types/ledger";

interface LedgerTableProps {
  rows: LedgerRow[];
  filters: LedgerFilters;
  deletingId: string | null;
  onEdit: (row: LedgerRow) => void;
  onDelete: (id: string) => void;
}

const typeBadgeClass: Record<LedgerRow["type"], string> = {
  INCOME: "border-emerald-200 bg-emerald-50 text-emerald-800",
  EXPENSE: "border-amber-200 bg-amber-50 text-amber-800",
  DONATION: "border-[#c7dbc9] bg-[#e9f0da] text-[#023727]",
};

const typeLabel: Record<LedgerRow["type"], string> = {
  INCOME: "Income",
  EXPENSE: "Expense",
  DONATION: "Donation",
};

function formatIstDisplayDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function DeleteConfirmButton({
  row,
  disabled,
  onDelete,
}: {
  row: LedgerRow;
  disabled: boolean;
  onDelete: (id: string) => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={`Delete ${row.title}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-red-600 text-white transition-colors hover:bg-red-700 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete ledger entry?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently remove &ldquo;{row.title}&rdquo; ({formatSignedInr(row.amount)}) from your income &amp; expenditure ledger.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => onDelete(row.id)} className="bg-red-600 text-white hover:bg-red-700">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function LedgerTable({ rows, filters, deletingId, onEdit, onDelete }: LedgerTableProps) {
  const periodLabel = buildPeriodLabel(filters.year, filters.month);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#dfe6da] bg-white shadow-sm">
      <div className="border-b border-[#eef2ea] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListFilter className="h-4 w-4 text-[#023727]" />
            <h2 className="text-sm font-semibold text-[#023727]">Ledger · {periodLabel}</h2>
          </div>
          <span className="rounded-full bg-[#f4f6f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#023727]">
            {rows.length} {rows.length === 1 ? "entry" : "entries"}
          </span>
        </div>
        <p className="mt-1 text-xs text-neutral-500">
          Donations are locked entries and are also included in the totals above. Manual income and expenses can be edited or deleted.
        </p>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#f4f6f0]/80 hover:bg-[#f4f6f0]/80">
              <TableHead className="text-xs font-semibold text-[#023727]">Date</TableHead>
              <TableHead className="text-xs font-semibold text-[#023727]">Type</TableHead>
              <TableHead className="text-xs font-semibold text-[#023727]">Title</TableHead>
              <TableHead className="text-xs font-semibold text-[#023727]">Category</TableHead>
              <TableHead className="text-xs font-semibold text-[#023727]">Reference</TableHead>
              <TableHead className="text-right text-xs font-semibold text-[#023727]">Amount</TableHead>
              <TableHead className="text-right text-xs font-semibold text-[#023727]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-xs text-neutral-500">
                  No ledger entries found for {periodLabel}. Add an income or expense entry above.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => {
                const isExpense = row.type === "EXPENSE";
                return (
                  <TableRow key={row.id} className="hover:bg-[#f4f6f0]/40">
                    <TableCell className="whitespace-nowrap text-xs font-medium text-neutral-700">
                      {formatIstDisplayDate(row.entryDate)}
                    </TableCell>
                    <TableCell>
                      <Badge className={`border text-[11px] font-semibold ${typeBadgeClass[row.type]}`}>
                        {typeLabel[row.type]}
                      </Badge>
                    </TableCell>
                    <TableCell className="min-w-[180px]">
                      <p className="text-sm font-medium text-neutral-900">{row.title}</p>
                      {row.notes && <p className="mt-0.5 line-clamp-1 text-xs text-neutral-400">{row.notes}</p>}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-neutral-700">{row.category}</TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-neutral-600">{row.reference || "—"}</TableCell>
                    <TableCell className={`whitespace-nowrap text-right text-sm font-bold ${isExpense ? "text-[#b8422b]" : "text-[#176148]"}`}>
                      {isExpense ? `-${formatSignedInr(row.amount)}` : `+${formatSignedInr(row.amount)}`}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right">
                      {row.locked ? (
                        <Link
                          href="/admin/donations"
                          title="Locked donation entry — view in Donations"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#dfe6da] bg-[#f4f6f0] px-2.5 py-1 text-[11px] font-medium text-[#023727] hover:bg-[#e9f0da]"
                        >
                          <Lock className="h-3 w-3" /> Locked
                        </Link>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(row)}
                            aria-label={`Edit ${row.title}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#023727] text-white transition-colors hover:bg-[#194e3c]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <DeleteConfirmButton row={row} disabled={deletingId === row.id} onDelete={onDelete} />
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
