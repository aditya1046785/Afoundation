import { Download, Loader2, Mail } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ReceiptItem } from "@/logic/receipt-chat-client";

function ReceiptRow({
  item, downloadingReceipt, emailingReceipt, onEmail, onDownload,
}: {
  item: ReceiptItem; downloadingReceipt: string | null; emailingReceipt: string | null;
  onEmail: (r: ReceiptItem) => void; onDownload: (r: ReceiptItem) => void;
}) {
  return (
    <TableRow className="hover:bg-slate-50">
      <TableCell><code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{item.receiptNumber}</code></TableCell>
      <TableCell><p className="text-sm font-medium text-slate-800">{item.donorName}</p><p className="text-xs text-slate-400">{item.donorEmail}</p></TableCell>
      <TableCell>
        <p className="text-sm font-semibold text-slate-800">{formatCurrency(item.amount)}</p>
        <div className="flex gap-1 mt-1 flex-wrap">
          <Badge className="text-[10px] border bg-slate-50 text-slate-700 border-slate-200">{item.source}</Badge>
          <Badge className="text-[10px] border bg-slate-50 text-slate-700 border-slate-200">{PAYMENT_STATUS_LABELS[item.status as keyof typeof PAYMENT_STATUS_LABELS] || item.status}</Badge>
        </div>
        <p className="text-xs text-slate-500 mt-1">{item.purpose || "General Donation"}</p>
        {item.transactionId ? <p className="text-[11px] text-slate-400">Txn ID: {item.transactionId}</p> : null}
      </TableCell>
      <TableCell>
        {item.isReferral && item.referral ? (
          <div>
            <Badge className="text-[10px] border bg-emerald-50 text-emerald-700 border-emerald-200">Referral</Badge>
            <p className="text-xs text-slate-600 mt-1">{item.referral.memberId}</p>
            <p className="text-xs text-slate-500">{item.referral.name || "Unknown"}</p>
          </div>
        ) : <span className="text-xs text-slate-400">-</span>}
      </TableCell>
      <TableCell className="text-xs text-slate-500">{formatDate(item.paidAt || item.createdAt)}</TableCell>
      <TableCell className="text-right">
        <div className="inline-flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onEmail(item)} disabled={emailingReceipt === item.id}>
            {emailingReceipt === item.id ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Mail className="w-3.5 h-3.5 mr-1" />}Email
          </Button>
          <Button variant="outline" size="sm" onClick={() => onDownload(item)} disabled={downloadingReceipt === item.id}>
            {downloadingReceipt === item.id ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Download className="w-3.5 h-3.5 mr-1" />}PDF
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

/** Paginated receipts table with email and PDF download actions. */
export function ReceiptsTable(props: {
  receipts: ReceiptItem[]; total: number; page: number; totalPages: number; isLoading: boolean;
  downloadingReceipt: string | null; emailingReceipt: string | null;
  onPageChange: (next: number) => void; onEmail: (r: ReceiptItem) => void; onDownload: (r: ReceiptItem) => void;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <p className="text-sm text-slate-500">Showing {props.receipts.length} of {props.total} receipts</p>
      </div>
      <div className="overflow-x-auto"><Table>
        <TableHeader><TableRow className="bg-slate-50">
          <TableHead className="text-xs font-semibold text-slate-600">Receipt #</TableHead>
          <TableHead className="text-xs font-semibold text-slate-600">Donor</TableHead>
          <TableHead className="text-xs font-semibold text-slate-600">Details</TableHead>
          <TableHead className="text-xs font-semibold text-slate-600">Referral</TableHead>
          <TableHead className="text-xs font-semibold text-slate-600">Date</TableHead>
          <TableHead className="text-xs font-semibold text-slate-600 text-right">Action</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {props.isLoading ? (
            <TableRow><TableCell colSpan={6} className="py-10 text-center text-slate-400">Loading receipts...</TableCell></TableRow>
          ) : props.receipts.length === 0 ? (
            <TableRow><TableCell colSpan={6} className="py-10 text-center text-slate-400">No receipts found.</TableCell></TableRow>
          ) : (
            props.receipts.map((item) => (
              <ReceiptRow key={item.id} item={item} downloadingReceipt={props.downloadingReceipt} emailingReceipt={props.emailingReceipt} onEmail={props.onEmail} onDownload={props.onDownload} />
            ))
          )}
        </TableBody>
      </Table></div>
      <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
        <p className="text-xs text-slate-500">Page {props.page} of {props.totalPages}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => props.onPageChange(Math.max(1, props.page - 1))} disabled={props.page <= 1 || props.isLoading}>Prev</Button>
          <Button variant="outline" size="sm" onClick={() => props.onPageChange(Math.min(props.totalPages, props.page + 1))} disabled={props.page >= props.totalPages || props.isLoading}>Next</Button>
        </div>
      </div>
    </div>
  );
}
