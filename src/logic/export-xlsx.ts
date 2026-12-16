import type { ExportColumnDef, ExportDatasetPayload } from "@/types/admin-export";
import {
  buildExportFilename,
  formatExportCell,
  formatExportTimestampIST,
  triggerBlobDownload,
} from "@/logic/export-formatters";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(value: string): string {
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colLetter(index: number): string {
  let n = index + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function buildCellXml(ref: string, value: unknown, col: ExportColumnDef): string {
  if ((col.type === "number" || col.type === "currency") && value !== null && value !== undefined && value !== "") {
    const num = Number(value);
    if (!Number.isNaN(num)) return `<c r="${ref}" t="n"><v>${num}</v></c>`;
  }
  const text = formatExportCell(value, col, false);
  return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(text)}</t></is></c>`;
}

function buildDataSheetXml(rows: Record<string, unknown>[], columns: ExportColumnDef[]): string {
  const widths = columns.map((col, idx) => {
    let maxLen = col.label.length + 4;
    for (let i = 0; i < Math.min(rows.length, 200); i++) {
      const len = formatExportCell(rows[i][col.key], col, false).length + 3;
      if (len > maxLen) maxLen = len;
    }
    return `<col min="${idx + 1}" max="${idx + 1}" width="${Math.min(48, Math.max(12, maxLen))}" customWidth="1"/>`;
  }).join("");

  const headerCells = columns.map((c, i) => `<c r="${colLetter(i)}1" s="1" t="inlineStr"><is><t>${escapeXml(c.label)}</t></is></c>`).join("");
  const dataRows = rows.map((row, rIdx) => {
    const cells = columns.map((col, cIdx) => buildCellXml(`${colLetter(cIdx)}${rIdx + 2}`, row[col.key], col)).join("");
    return `<row r="${rIdx + 2}">${cells}</row>`;
  }).join("");

  const lastCol = colLetter(Math.max(0, columns.length - 1));
  const lastRow = Math.max(1, rows.length + 1);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
    `<cols>${widths}</cols><sheetData><row r="1">${headerCells}</row>${dataRows}</sheetData>` +
    `<autoFilter ref="A1:${lastCol}${lastRow}"/></worksheet>`;
}

function buildSummarySheetXml(payload: ExportDatasetPayload, title: string): string {
  const pairs: [string, string][] = [
    ["Report Title", title],
    ["Subtitle", payload.subtitle],
    ["Generated At", formatExportTimestampIST()],
    ["Total Records Exported", String(payload.rows.length)],
    ...(payload.appliedFilters?.length ? [["Applied Filters", payload.appliedFilters.join(" | ")] as [string, string]] : []),
    ...(payload.summary || []).map((s): [string, string] => [s.label, s.value]),
  ];
  const rowsXml = pairs.map(([k, v], i) =>
    `<row r="${i + 1}">` +
    `<c r="A${i + 1}" s="1" t="inlineStr"><is><t>${escapeXml(k)}</t></is></c>` +
    `<c r="B${i + 1}" t="inlineStr"><is><t>${escapeXml(v)}</t></is></c></row>`,
  ).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<cols><col min="1" max="1" width="28" customWidth="1"/><col min="2" max="2" width="52" customWidth="1"/></cols>` +
    `<sheetData>${rowsXml}</sheetData></worksheet>`;
}

function createStoreZip(entries: { name: string; data: Uint8Array }[]): Blob {
  const enc = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = enc.encode(entry.name);
    const crc = crc32(entry.data);
    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true);
    lv.setUint32(14, crc, true); lv.setUint32(18, entry.data.length, true); lv.setUint32(22, entry.data.length, true);
    lv.setUint16(26, nameBytes.length, true); local.set(nameBytes, 30);
    localParts.push(local, entry.data);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, entry.data.length, true); cv.setUint32(24, entry.data.length, true);
    cv.setUint16(28, nameBytes.length, true); cv.setUint32(42, offset, true); central.set(nameBytes, 46);
    centralParts.push(central);
    offset += local.length + entry.data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);

  return new Blob([...localParts, ...centralParts, eocd] as BlobPart[], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export function buildXlsxBlob(
  payload: ExportDatasetPayload,
  columns: ExportColumnDef[],
  title: string,
  includeMetadataSheet: boolean,
): Blob {
  const enc = new TextEncoder();
  const sheets = includeMetadataSheet
    ? [{ name: "Data", xml: buildDataSheetXml(payload.rows, columns) }, { name: "Summary", xml: buildSummarySheetXml(payload, title) }]
    : [{ name: "Data", xml: buildDataSheetXml(payload.rows, columns) }];

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("") +
    `</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>` +
    sheets.map((s, i) => `<sheet name="${s.name}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") + `</sheets></workbook>`;

  const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("") +
    `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;

  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>` +
    `<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF023727"/></patternFill></fill></fills>` +
    `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs></styleSheet>`;

  return createStoreZip([
    { name: "[Content_Types].xml", data: enc.encode(contentTypes) },
    { name: "_rels/.rels", data: enc.encode(rels) },
    { name: "xl/workbook.xml", data: enc.encode(workbook) },
    { name: "xl/_rels/workbook.xml.rels", data: enc.encode(wbRels) },
    { name: "xl/styles.xml", data: enc.encode(styles) },
    ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: enc.encode(s.xml) })),
  ]);
}

export function downloadDatasetXlsx(
  payload: ExportDatasetPayload,
  columns: ExportColumnDef[],
  title: string,
  includeMetadataSheet: boolean,
): void {
  const blob = buildXlsxBlob(payload, columns, title, includeMetadataSheet);
  triggerBlobDownload(blob, buildExportFilename(title, "xlsx"));
}
