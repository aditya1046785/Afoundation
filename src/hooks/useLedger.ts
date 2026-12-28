"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { formatDateInputIst, getIstDateParts } from "@/logic/ledger-utils";
import { LEDGER_MONTH_LABELS, type LedgerDashboardData, type LedgerEntryDirection, type LedgerFilters, type LedgerRow } from "@/types/ledger";

export interface LedgerEntryPayload {
  type: LedgerEntryDirection;
  entryDate: string;
  title: string;
  category: string;
  amount: number;
  reference: string;
  notes: string;
}

function buildQuery(filters: LedgerFilters): string {
  const params = new URLSearchParams({ year: String(filters.year) });
  if (filters.month) params.set("month", String(filters.month));
  if (filters.type !== "ALL") params.set("type", filters.type);
  if (filters.category) params.set("category", filters.category);
  if (filters.search.trim()) params.set("search", filters.search.trim());
  return params.toString();
}

function syncBrowserUrl(query: string) {
  if (typeof window === "undefined") return;
  window.history.replaceState(null, "", `${window.location.pathname}?${query}`);
}

export function buildPeriodLabel(year: number, month: number | null): string {
  return month ? `${LEDGER_MONTH_LABELS[month - 1]} ${year}` : String(year);
}

export function formatSignedInr(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const formatted = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.abs(amount));
  return `${sign}₹${formatted}`;
}

export function formatCompactInr(amount: number): string {
  if (amount === 0) return "₹0";
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(1).replace(/\.0$/, "")} Cr`;
  if (abs >= 100_000) return `${sign}₹${(abs / 100_000).toFixed(1).replace(/\.0$/, "")} L`;
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${sign}₹${Math.round(abs)}`;
}

export function useLedger(initialData: LedgerDashboardData) {
  const [data, setData] = useState<LedgerDashboardData>(initialData);
  const [draftFilters, setDraftFilters] = useState<LedgerFilters>(initialData.filters);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<LedgerRow | null>(null);

  const fetchLedger = useCallback(async (nextFilters: LedgerFilters) => {
    setLoading(true);
    try {
      const query = buildQuery(nextFilters);
      const res = await fetch(`/api/admin/ledger?${query}`, { cache: "no-store" });
      const json = (await res.json()) as { success?: boolean; error?: string; data?: LedgerDashboardData };
      if (!res.ok || !json.success || !json.data) throw new Error(json.error || "Failed to load ledger");
      setData(json.data);
      setDraftFilters(json.data.filters);
      syncBrowserUrl(query);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load ledger");
    } finally {
      setLoading(false);
    }
  }, []);

  const applyFilters = useCallback(
    async (override?: Partial<LedgerFilters>) => {
      await fetchLedger({ ...draftFilters, ...override });
    },
    [draftFilters, fetchLedger],
  );

  const resetFilters = useCallback(async () => {
    const { year } = getIstDateParts();
    await fetchLedger({ year, month: null, type: "ALL", category: "", search: "" });
  }, [fetchLedger]);

  const saveEntry = useCallback(
    async (payload: LedgerEntryPayload): Promise<boolean> => {
      setSubmitting(true);
      try {
        const isEdit = Boolean(editingRow);
        const url = isEdit ? `/api/admin/ledger/${editingRow!.id}` : "/api/admin/ledger";
        const res = await fetch(url, {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as { success?: boolean; error?: string };
        if (!res.ok || !json.success) throw new Error(json.error || "Could not save entry");
        const entryParts = getIstDateParts(new Date(`${payload.entryDate}T12:00:00.000+05:30`));
        const outsideYear = entryParts.year !== data.filters.year;
        const outsideMonth = Boolean(data.filters.month && entryParts.month !== data.filters.month);
        toast.success(
          outsideYear || outsideMonth
            ? `${isEdit ? "Updated" : "Saved"} entry for ${buildPeriodLabel(entryParts.year, entryParts.month)}`
            : isEdit ? "Ledger entry updated" : "Ledger entry added",
        );
        setEditingRow(null);
        await fetchLedger(data.filters);
        return true;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not save entry");
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [data.filters, editingRow, fetchLedger],
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      setDeletingId(id);
      try {
        const res = await fetch(`/api/admin/ledger/${id}`, { method: "DELETE" });
        const json = (await res.json()) as { success?: boolean; error?: string };
        if (!res.ok || !json.success) throw new Error(json.error || "Could not delete entry");
        if (editingRow?.id === id) setEditingRow(null);
        toast.success("Ledger entry deleted");
        await fetchLedger(data.filters);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not delete entry");
      } finally {
        setDeletingId(null);
      }
    },
    [data.filters, editingRow, fetchLedger],
  );

  return {
    data,
    draftFilters,
    setDraftFilters,
    loading,
    submitting,
    deletingId,
    editingRow,
    setEditingRow,
    todayIst: formatDateInputIst(),
    applyFilters,
    resetFilters,
    saveEntry,
    deleteEntry,
  };
}
