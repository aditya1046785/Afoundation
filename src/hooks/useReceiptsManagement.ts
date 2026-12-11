"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  buildManualReceiptPayload,
  EMPTY_MANUAL_RECEIPT_FORM,
  validateDeleteAllReceipts,
  validateManualReceiptForm,
  type ManualReceiptForm,
  type ReceiptItem,
  type ReceiptListResponse,
} from "@/logic/receipt-chat-client";

/** Manage receipt listing, manual receipt creation, PDF/email actions, and delete-all confirmation. */
export function useReceiptsManagement() {
  const [receipts, setReceipts] = useState<ReceiptItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [downloadingReceipt, setDownloadingReceipt] = useState<string | null>(null);
  const [emailingReceipt, setEmailingReceipt] = useState<string | null>(null);
  const [form, setForm] = useState<ManualReceiptForm>(EMPTY_MANUAL_RECEIPT_FORM);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const fetchReceipts = useCallback(async (pageOverride?: number) => {
    setIsLoading(true);
    try {
      const currentPage = pageOverride ?? page;
      const params = new URLSearchParams({ page: String(currentPage), pageSize: String(pageSize), search });
      if (source !== "all") params.set("source", source);
      const res = await fetch(`/api/receipts?${params.toString()}`);
      const data = await res.json();
      if (!data.success) { toast.error(data.error || "Failed to load receipts"); return; }
      const payload = data.data as ReceiptListResponse;
      setReceipts(payload.receipts);
      setTotal(payload.total);
    } catch { toast.error("Failed to load receipts"); }
    finally { setIsLoading(false); }
  }, [page, pageSize, search, source]);

  useEffect(() => { fetchReceipts(); }, [fetchReceipts]);

  const handleFormChange = <K extends keyof ManualReceiptForm>(key: K, value: ManualReceiptForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreateReceipt = async () => {
    const error = validateManualReceiptForm(form);
    if (error) { toast.error(error); return; }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/receipts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildManualReceiptPayload(form)),
      });
      const data = await res.json();
      if (!data.success) { toast.error(data.error || "Failed to generate receipt"); return; }
      const created = data.data;
      toast.success(`Receipt ${created.receiptNumber} generated`);
      setIsCreateOpen(false);
      setForm(EMPTY_MANUAL_RECEIPT_FORM);
      await fetchReceipts();
      window.open(`/api/receipts/${created.receiptNumber}/pdf`, "_blank", "noopener,noreferrer");
    } catch { toast.error("Failed to generate receipt"); }
    finally { setIsSubmitting(false); }
  };

  const handleDownload = async (receipt: ReceiptItem) => {
    setDownloadingReceipt(receipt.id);
    try { window.open(`/api/receipts/${receipt.receiptNumber}/pdf`, "_blank", "noopener,noreferrer"); }
    catch { toast.error("Failed to download receipt PDF"); }
    finally { setDownloadingReceipt(null); }
  };

  const handleEmail = async (receipt: ReceiptItem) => {
    setEmailingReceipt(receipt.id);
    try {
      const res = await fetch(`/api/receipts/${receipt.receiptNumber}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: receipt.donorEmail }),
      });
      const data = await res.json();
      if (!data.success) { toast.error(data.error || "Failed to send receipt email"); return; }
      toast.success(data.message || "Receipt email sent");
    } catch { toast.error("Failed to send receipt email"); }
    finally { setEmailingReceipt(null); }
  };

  const handleDeleteAll = async () => {
    const error = validateDeleteAllReceipts(deletePassword, deleteConfirmText);
    if (error) { toast.error(error); return; }
    setIsDeletingAll(true);
    try {
      const res = await fetch("/api/receipts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword, confirmText: deleteConfirmText }),
      });
      const data = await res.json();
      if (!data.success) { toast.error(data.error || "Failed to delete receipts"); return; }
      toast.success(data.message || "All receipt entries deleted");
      setIsDeleteAllOpen(false);
      setDeletePassword("");
      setDeleteConfirmText("");
      setPage(1);
      await fetchReceipts(1);
    } catch { toast.error("Failed to delete receipts"); }
    finally { setIsDeletingAll(false); }
  };

  return {
    receipts, total, page, setPage, search, setSearch, source, setSource,
    isLoading, isCreateOpen, setIsCreateOpen, isDeleteAllOpen, setIsDeleteAllOpen,
    isSubmitting, isDeletingAll, downloadingReceipt, emailingReceipt,
    form, setForm, deletePassword, setDeletePassword, deleteConfirmText, setDeleteConfirmText,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    handleFormChange, handleCreateReceipt, handleDownload, handleEmail, handleDeleteAll,
  };
}
