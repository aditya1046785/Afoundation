"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ExportColumnDef, ExportCustomizationOptions } from "@/types/admin-export";

interface ColumnsSectionProps {
  columns: ExportColumnDef[];
  selectedColumns: string[];
  open: boolean;
  onToggleOpen: () => void;
  onToggleColumn: (key: string) => void;
  onSelectAll: () => void;
  onResetDefault: () => void;
}

export function ExportColumnsSection({
  columns,
  selectedColumns,
  open,
  onToggleOpen,
  onToggleColumn,
  onSelectAll,
  onResetDefault,
}: ColumnsSectionProps) {
  return (
    <div className="rounded-lg border border-slate-200">
      <button
        type="button"
        onClick={onToggleOpen}
        className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <span className="flex items-center gap-1.5">
          {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          Customize Columns
        </span>
        <span className="text-slate-400 font-normal">
          {selectedColumns.length} / {columns.length} selected
        </span>
      </button>
      {open && (
        <div className="border-t border-slate-100 px-3 py-3 space-y-2.5">
          <div className="flex justify-end gap-3 text-xs">
            <button type="button" className="text-emerald-700 hover:underline" onClick={onSelectAll}>
              Select All
            </button>
            <button type="button" className="text-slate-500 hover:underline" onClick={onResetDefault}>
              Reset Default
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {columns.map((col) => (
              <label key={col.key} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <Checkbox
                  checked={selectedColumns.includes(col.key)}
                  onCheckedChange={() => onToggleColumn(col.key)}
                />
                <span>{col.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface LayoutSectionProps {
  defaultTitle: string;
  options: ExportCustomizationOptions;
  setOptions: React.Dispatch<React.SetStateAction<ExportCustomizationOptions>>;
  open: boolean;
  onToggleOpen: () => void;
}

export function ExportLayoutSection({
  defaultTitle,
  options,
  setOptions,
  open,
  onToggleOpen,
}: LayoutSectionProps) {
  return (
    <div className="rounded-lg border border-slate-200">
      <button
        type="button"
        onClick={onToggleOpen}
        className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <span className="flex items-center gap-1.5">
          {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          Layout &amp; Report Options
        </span>
        <span className="text-slate-400 font-normal">Optional</span>
      </button>
      {open && (
        <div className="border-t border-slate-100 px-3 py-3 space-y-3">
          <div className="space-y-1">
            <Label htmlFor="export-report-title" className="text-xs text-slate-600">Report Title</Label>
            <Input
              id="export-report-title"
              value={options.title}
              onChange={(e) => setOptions((p) => ({ ...p, title: e.target.value }))}
              placeholder={defaultTitle}
            />
          </div>
          {options.format === "pdf" && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">Orientation</Label>
                <Select
                  value={options.orientation}
                  onValueChange={(v) => setOptions((p) => ({ ...p, orientation: v as ExportCustomizationOptions["orientation"] }))}
                >
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto (Smart)</SelectItem>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="landscape">Landscape</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">Paper Size</Label>
                <Select
                  value={options.paperSize}
                  onValueChange={(v) => setOptions((p) => ({ ...p, paperSize: v as ExportCustomizationOptions["paperSize"] }))}
                >
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a4">A4</SelectItem>
                    <SelectItem value="letter">Letter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <div className="space-y-2 pt-1">
            {options.format === "pdf" && (
              <>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <Checkbox
                    checked={options.includeSummary}
                    onCheckedChange={(v) => setOptions((p) => ({ ...p, includeSummary: Boolean(v) }))}
                  />
                  <span>Include summary totals &amp; active filters</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <Checkbox
                    checked={options.includePageNumbers}
                    onCheckedChange={(v) => setOptions((p) => ({ ...p, includePageNumbers: Boolean(v) }))}
                  />
                  <span>Include page numbers &amp; footer</span>
                </label>
              </>
            )}
            {options.format === "xlsx" && (
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <Checkbox
                  checked={options.includeMetadataSheet}
                  onCheckedChange={(v) => setOptions((p) => ({ ...p, includeMetadataSheet: Boolean(v) }))}
                />
                <span>Include Summary &amp; Metadata sheet</span>
              </label>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
