export type ExportDatasetId =
  | "donations"
  | "receipts"
  | "members"
  | "pending_members"
  | "certificates"
  | "id_cards"
  | "referrals_leaderboard"
  | "referrals_payments"
  | "referrals_members"
  | "messages"
  | "partner_applications"
  | "event_participants"
  | "finance_ledger";

export type ExportFormat = "pdf" | "xlsx" | "csv";
export type ExportScope = "filtered" | "all";
export type ExportOrientation = "auto" | "portrait" | "landscape";
export type ExportPaperSize = "a4" | "letter";
export type ExportColumnType = "text" | "number" | "currency" | "date" | "boolean";

export interface ExportColumnDef {
  key: string;
  label: string;
  type?: ExportColumnType;
  defaultSelected?: boolean;
  pdfWeight?: number;
}

export interface ExportSummaryItem {
  label: string;
  value: string;
}

export interface ExportDatasetMeta {
  id: ExportDatasetId;
  defaultTitle: string;
  subtitle: string;
  adminOnly?: boolean;
  supportsDateRange?: boolean;
  columns: ExportColumnDef[];
}

export interface ExportDatasetPayload {
  dataset: ExportDatasetId;
  defaultTitle: string;
  subtitle: string;
  totalCount: number;
  truncated: boolean;
  columns: ExportColumnDef[];
  rows: Record<string, unknown>[];
  summary?: ExportSummaryItem[];
  appliedFilters?: string[];
}

export interface ExportCustomizationOptions {
  format: ExportFormat;
  scope: ExportScope;
  selectedColumns: string[];
  title: string;
  orientation: ExportOrientation;
  paperSize: ExportPaperSize;
  includeSummary: boolean;
  includePageNumbers: boolean;
  includeMetadataSheet: boolean;
  dateFrom: string;
  dateTo: string;
}

export interface ExportFilterParams {
  scope?: ExportScope;
  search?: string;
  source?: string;
  benefit?: string;
  membershipType?: string;
  isApproved?: string;
  partnerFilter?: string;
  eventId?: string;
  dateFrom?: string;
  dateTo?: string;
  year?: string;
  month?: string;
  ledgerType?: string;
  category?: string;
}
