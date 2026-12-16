import jsPDF from "jspdf";
import type {
  ExportColumnDef,
  ExportCustomizationOptions,
  ExportDatasetPayload,
} from "@/types/admin-export";
import {
  buildExportFilename,
  formatExportCell,
  formatExportTimestampIST,
} from "@/logic/export-formatters";

const MARGIN = 12;

function resolveOrientation(
  pref: ExportCustomizationOptions["orientation"],
  colCount: number,
): "portrait" | "landscape" {
  if (pref === "portrait" || pref === "landscape") return pref;
  return colCount > 5 ? "landscape" : "portrait";
}

function computeColWidths(columns: ExportColumnDef[], totalWidth: number): number[] {
  const totalWeight = columns.reduce((s, c) => s + (c.pdfWeight ?? 1), 0);
  return columns.map((c) => ((c.pdfWeight ?? 1) / totalWeight) * totalWidth);
}

function drawReportHeader(
  doc: jsPDF,
  payload: ExportDatasetPayload,
  options: ExportCustomizationOptions,
  pageWidth: number,
): number {
  doc.setFillColor(2, 55, 39);
  doc.rect(0, 0, pageWidth, 24, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(options.title || payload.defaultTitle, MARGIN, 10.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(210, 230, 220);
  doc.text(`Nirashray Foundation  |  ${payload.subtitle}`, MARGIN, 17);
  doc.text(`Generated: ${formatExportTimestampIST()}`, pageWidth - MARGIN, 10.5, { align: "right" });

  let y = 30;
  if (options.includeSummary && (payload.summary?.length || payload.appliedFilters?.length)) {
    doc.setFontSize(8);
    doc.setTextColor(60, 70, 80);
    if (payload.summary?.length) {
      const summaryLine = payload.summary.map((s) => `${s.label}: ${s.value}`).join("   |   ");
      doc.text(summaryLine, MARGIN, y);
      y += 5;
    }
    if (payload.appliedFilters?.length) {
      doc.setTextColor(100, 110, 120);
      doc.text(`Filters: ${payload.appliedFilters.join("  •  ")}`, MARGIN, y);
      y += 5;
    }
  }
  return y + 1;
}

function drawTableHeader(
  doc: jsPDF,
  columns: ExportColumnDef[],
  widths: number[],
  y: number,
  tableWidth: number,
): number {
  doc.setFillColor(241, 245, 249);
  doc.rect(MARGIN, y, tableWidth, 8, "F");
  doc.setDrawColor(203, 213, 225);
  doc.line(MARGIN, y + 8, MARGIN + tableWidth, y + 8);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);

  let x = MARGIN;
  columns.forEach((col, i) => {
    const isRight = col.type === "currency" || col.type === "number";
    const tx = isRight ? x + widths[i] - 2 : x + 2;
    const label = doc.splitTextToSize(col.label, widths[i] - 4)[0] || col.label;
    doc.text(label, tx, y + 5.2, { align: isRight ? "right" : "left" });
    x += widths[i];
  });
  return y + 8;
}

function drawTableRow(
  doc: jsPDF,
  row: Record<string, unknown>,
  columns: ExportColumnDef[],
  widths: number[],
  y: number,
  tableWidth: number,
  shaded: boolean,
): number {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  const cellLines = columns.map((col, i) =>
    doc.splitTextToSize(formatExportCell(row[col.key], col, true), Math.max(10, widths[i] - 4)) as string[],
  );
  const maxLines = Math.max(1, ...cellLines.map((l) => Math.min(l.length, 4)));
  const rowHeight = maxLines * 3.6 + 3.4;

  if (shaded) {
    doc.setFillColor(248, 250, 252);
    doc.rect(MARGIN, y, tableWidth, rowHeight, "F");
  }
  doc.setDrawColor(226, 232, 240);
  doc.line(MARGIN, y + rowHeight, MARGIN + tableWidth, y + rowHeight);
  doc.setTextColor(30, 41, 59);

  let x = MARGIN;
  columns.forEach((col, i) => {
    const isRight = col.type === "currency" || col.type === "number";
    const tx = isRight ? x + widths[i] - 2 : x + 2;
    doc.text(cellLines[i].slice(0, 4), tx, y + 4.3, { align: isRight ? "right" : "left" });
    x += widths[i];
  });
  return y + rowHeight;
}

export function downloadDatasetPdf(
  payload: ExportDatasetPayload,
  columns: ExportColumnDef[],
  options: ExportCustomizationOptions,
): void {
  const orientation = resolveOrientation(options.orientation, columns.length);
  const doc = new jsPDF({ orientation, unit: "mm", format: options.paperSize });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const tableWidth = pageWidth - MARGIN * 2;
  const widths = computeColWidths(columns, tableWidth);

  let y = drawReportHeader(doc, payload, options, pageWidth);
  y = drawTableHeader(doc, columns, widths, y, tableWidth);

  payload.rows.forEach((row, idx) => {
    if (y + 20 > pageHeight - 14) {
      doc.addPage();
      y = drawTableHeader(doc, columns, widths, MARGIN, tableWidth);
    }
    y = drawTableRow(doc, row, columns, widths, y, tableWidth, idx % 2 === 1);
  });

  if (options.includePageNumbers) {
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(120, 130, 140);
      doc.text(`Page ${p} of ${totalPages}`, pageWidth - MARGIN, pageHeight - 6, { align: "right" });
      doc.text("Confidential — Nirashray Foundation Admin Export", MARGIN, pageHeight - 6);
    }
  }

  doc.save(buildExportFilename(options.title || payload.defaultTitle, "pdf"));
}
