import type { ExportColumnDef, ExportDatasetPayload } from "@/types/admin-export";
import { buildExportFilename, formatExportCell, triggerBlobDownload } from "@/logic/export-formatters";

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function escapeCsvCell(raw: string): string {
  const safe = FORMULA_PREFIX.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsvContent(
  rows: Record<string, unknown>[],
  columns: ExportColumnDef[],
): string {
  const header = columns.map((c) => escapeCsvCell(c.label)).join(",");
  const body = rows.map((row) =>
    columns.map((col) => escapeCsvCell(formatExportCell(row[col.key], col, false))).join(","),
  );
  return `\uFEFF${[header, ...body].join("\r\n")}`;
}

export function downloadDatasetCsv(
  payload: ExportDatasetPayload,
  columns: ExportColumnDef[],
  title: string,
): void {
  const content = buildCsvContent(payload.rows, columns);
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(blob, buildExportFilename(title, "csv"));
}
