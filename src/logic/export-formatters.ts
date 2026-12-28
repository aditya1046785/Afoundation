import type { ExportColumnDef } from "@/types/admin-export";

export function formatExportDateIST(value: unknown): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatExportTimestampIST(date = new Date()): string {
  return `${date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })} IST`;
}

export function formatExportCell(value: unknown, col: ExportColumnDef, forPdf = false): string {
  if (value === null || value === undefined || value === "") return "—";
  if (col.type === "date") return formatExportDateIST(value);
  if (col.type === "boolean") return value ? "Yes" : "No";
  if (col.type === "currency") {
    const num = Number(value);
    if (Number.isNaN(num)) return String(value);
    const sign = num < 0 ? "-" : "";
    const formatted = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.abs(num));
    return forPdf ? `${sign}INR ${formatted}` : `${sign}₹${formatted}`;
  }
  if (col.type === "number") {
    const num = Number(value);
    return Number.isNaN(num) ? String(value) : String(num);
  }
  return String(value).replace(/\s+/g, " ").trim() || "—";
}

export function buildExportFilename(base: string, ext: string): string {
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "export";
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return `nirashray-${slug}-${today}.${ext}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
