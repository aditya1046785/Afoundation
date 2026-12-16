import assert from "node:assert/strict";
import test from "node:test";
import { getExportDatasetMeta, isExportAllowedForRole } from "../src/logic/admin-export-datasets";
import { buildCsvContent, escapeCsvCell } from "../src/logic/export-csv";
import { buildExportFilename, formatExportCell } from "../src/logic/export-formatters";
import { buildXlsxBlob } from "../src/logic/export-xlsx";
import type { ExportColumnDef, ExportDatasetPayload } from "../src/types/admin-export";

test("dataset registry enforces role gating and adminOnly restrictions", () => {
  const donations = getExportDatasetMeta("donations");
  assert.ok(donations);
  assert.equal(isExportAllowedForRole(donations, "MANAGER"), true);
  assert.equal(isExportAllowedForRole(donations, "MEMBER"), false);

  const partners = getExportDatasetMeta("partner_applications");
  assert.ok(partners);
  assert.equal(isExportAllowedForRole(partners, "MANAGER"), false);
  assert.equal(isExportAllowedForRole(partners, "ADMIN"), true);
  assert.equal(isExportAllowedForRole(partners, "SUPER_ADMIN"), true);
  assert.equal(getExportDatasetMeta("unknown_table"), null);
});

test("CSV escaping neutralizes formula injection and preserves UTF-8 BOM", () => {
  assert.equal(escapeCsvCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell("+cmd"), "'+cmd");
  assert.equal(escapeCsvCell('Hello, "World"'), '"Hello, ""World"""');

  const cols: ExportColumnDef[] = [
    { key: "name", label: "Name", type: "text" },
    { key: "amount", label: "Amount", type: "currency" },
  ];
  const csv = buildCsvContent([{ name: "=1+1", amount: 1500 }], cols);
  assert.ok(csv.startsWith("\uFEFFName,Amount\r\n"));
  assert.ok(csv.includes("'=1+1"));
});

test("PDF currency formatting uses INR instead of unsupported rupee glyph", () => {
  const col: ExportColumnDef = { key: "amount", label: "Amount", type: "currency" };
  assert.equal(formatExportCell(2500, col, true), "INR 2,500");
  assert.equal(formatExportCell(2500, col, false), "₹2,500");
  assert.equal(formatExportCell(null, col, true), "—");
  assert.ok(buildExportFilename("Donations Ledger!", "pdf").endsWith(".pdf"));
});

test("XLSX builder produces valid ZIP container with PK header", async () => {
  const cols: ExportColumnDef[] = [
    { key: "receiptNumber", label: "Receipt #", type: "text" },
    { key: "amount", label: "Amount", type: "currency" },
  ];
  const payload: ExportDatasetPayload = {
    dataset: "donations",
    defaultTitle: "Donations Ledger",
    subtitle: "Test export",
    totalCount: 1,
    truncated: false,
    columns: cols,
    rows: [{ receiptNumber: "DON-2026-00001", amount: 5000 }],
    summary: [{ label: "Total", value: "INR 5,000" }],
  };
  const blob = buildXlsxBlob(payload, cols, "Donations Ledger", true);
  assert.ok(blob.size > 500);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  assert.equal(bytes[0], 0x50); // P
  assert.equal(bytes[1], 0x4b); // K
});
