"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ExportColumnsSection, ExportLayoutSection } from "@/components/dashboard/ListExportOptionsSections";
import { EXPORT_DATASET_REGISTRY } from "@/logic/admin-export-datasets";
import { downloadDatasetCsv } from "@/logic/export-csv";
import { downloadDatasetPdf } from "@/logic/export-pdf";
import { downloadDatasetXlsx } from "@/logic/export-xlsx";
import type {
  ExportCustomizationOptions,
  ExportDatasetId,
  ExportDatasetPayload,
  ExportFilterParams,
  ExportFormat,
} from "@/types/admin-export";

interface ListExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataset: ExportDatasetId;
  filters?: Omit<ExportFilterParams, "scope" | "dateFrom" | "dateTo">;
  hasActiveFilters?: boolean;
}

function defaultOptionsFor(dataset: ExportDatasetId): ExportCustomizationOptions {
  const meta = EXPORT_DATASET_REGISTRY[dataset];
  return {
    format: "pdf",
    scope: "filtered",
    selectedColumns: meta.columns.filter((c) => c.defaultSelected !== false).map((c) => c.key),
    title: meta.defaultTitle,
    orientation: "auto",
    paperSize: "a4",
    includeSummary: true,
    includePageNumbers: true,
    includeMetadataSheet: true,
    dateFrom: "",
    dateTo: "",
  };
}

function buildExportUrl(
  dataset: ExportDatasetId,
  options: ExportCustomizationOptions,
  filters?: Omit<ExportFilterParams, "scope" | "dateFrom" | "dateTo">,
): string {
  const params = new URLSearchParams({ scope: options.scope });
  if (options.dateFrom) params.set("dateFrom", options.dateFrom);
  if (options.dateTo) params.set("dateTo", options.dateTo);
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== "all") params.set(k, v);
    });
  }
  return `/api/admin/export/${dataset}?${params.toString()}`;
}

export function ListExportDialog({
  open,
  onOpenChange,
  dataset,
  filters,
  hasActiveFilters = false,
}: ListExportDialogProps) {
  const meta = EXPORT_DATASET_REGISTRY[dataset];
  const [options, setOptions] = useState<ExportCustomizationOptions>(() => defaultOptionsFor(dataset));
  const [showColumns, setShowColumns] = useState(false);
  const [showLayout, setShowLayout] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const toggleColumn = (key: string) => {
    setOptions((prev) => {
      const exists = prev.selectedColumns.includes(key);
      if (exists && prev.selectedColumns.length === 1) {
        toast.error("Select at least one column to export.");
        return prev;
      }
      return {
        ...prev,
        selectedColumns: exists
          ? prev.selectedColumns.filter((k) => k !== key)
          : [...prev.selectedColumns, key],
      };
    });
  };

  async function handleExport() {
    setIsExporting(true);
    try {
      const res = await fetch(buildExportUrl(dataset, options, filters), { cache: "no-store" });
      const json = (await res.json()) as { success: boolean; error?: string; data?: ExportDatasetPayload };
      if (!res.ok || !json.success || !json.data) throw new Error(json.error || "Failed to fetch export data");

      const payload = json.data;
      if (payload.rows.length === 0) {
        toast.info("No records match the selected criteria.");
        return;
      }
      const activeCols = payload.columns.filter((c) => options.selectedColumns.includes(c.key));
      const reportTitle = options.title.trim() || payload.defaultTitle;

      if (options.format === "pdf") downloadDatasetPdf(payload, activeCols, options);
      else if (options.format === "xlsx") downloadDatasetXlsx(payload, activeCols, reportTitle, options.includeMetadataSheet);
      else downloadDatasetCsv(payload, activeCols, reportTitle);

      toast[payload.truncated ? "warning" : "success"](
        payload.truncated
          ? `Exported the latest ${payload.rows.length.toLocaleString("en-IN")} records (safety limit reached).`
          : `Downloaded ${payload.rows.length.toLocaleString("en-IN")} records as ${options.format.toUpperCase()}.`,
      );
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Export {meta.defaultTitle}</DialogTitle>
          <DialogDescription>Download the complete list in PDF, Excel, or CSV format.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Format</Label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: "pdf", label: "PDF Report", icon: FileText },
                { id: "xlsx", label: "Excel (.xlsx)", icon: FileSpreadsheet },
                { id: "csv", label: "CSV (.csv)", icon: Download },
              ] as const).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setOptions((p) => ({ ...p, format: id as ExportFormat }))}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    options.format === id ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {hasActiveFilters && (
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Data Scope</Label>
              <div className="grid grid-cols-2 gap-2">
                {([{ id: "filtered", label: "Current filtered view" }, { id: "all", label: "Complete list (All)" }] as const).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setOptions((p) => ({ ...p, scope: id }))}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      options.scope === id ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {meta.supportsDateRange && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="export-date-from" className="text-xs text-slate-600">From Date (Optional)</Label>
                <Input id="export-date-from" type="date" value={options.dateFrom} onChange={(e) => setOptions((p) => ({ ...p, dateFrom: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="export-date-to" className="text-xs text-slate-600">To Date (Optional)</Label>
                <Input id="export-date-to" type="date" value={options.dateTo} onChange={(e) => setOptions((p) => ({ ...p, dateTo: e.target.value }))} />
              </div>
            </div>
          )}

          <ExportColumnsSection
            columns={meta.columns}
            selectedColumns={options.selectedColumns}
            open={showColumns}
            onToggleOpen={() => setShowColumns((v) => !v)}
            onToggleColumn={toggleColumn}
            onSelectAll={() => setOptions((p) => ({ ...p, selectedColumns: meta.columns.map((c) => c.key) }))}
            onResetDefault={() => setOptions((p) => ({ ...p, selectedColumns: defaultOptionsFor(dataset).selectedColumns }))}
          />

          <ExportLayoutSection
            defaultTitle={meta.defaultTitle}
            options={options}
            setOptions={setOptions}
            open={showLayout}
            onToggleOpen={() => setShowLayout((v) => !v)}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isExporting}>Cancel</Button>
          <Button onClick={handleExport} disabled={isExporting} className="bg-emerald-700 hover:bg-emerald-800 text-white">
            {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            {isExporting ? "Preparing..." : `Download ${options.format.toUpperCase()}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
