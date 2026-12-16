"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useReceiptsManagement } from "@/hooks/useReceiptsManagement";
import { CreateReceiptDialog } from "./ReceiptDialogs";
import { ReceiptsTable } from "./ReceiptsTable";
import { ListExportButton } from "./ListExportButton";

export function ReceiptsClient() {
  const r = useReceiptsManagement();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-sm p-4 border border-slate-100">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search by receipt no, donor, email..."
                className="pl-9"
                value={r.search}
                onChange={(e) => { r.setSearch(e.target.value); r.setPage(1); }}
              />
            </div>
            <Select value={r.source} onValueChange={(value) => { r.setSource(value); r.setPage(1); }}>
              <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Source" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="ONLINE">Online</SelectItem>
                <SelectItem value="MANUAL">Manual</SelectItem>
                <SelectItem value="OFFLINE">Offline</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ListExportButton
              dataset="receipts"
              label="Download List"
              filters={{ search: r.search, source: r.source }}
              hasActiveFilters={Boolean(r.search) || r.source !== "all"}
            />

            <CreateReceiptDialog
              open={r.isCreateOpen}
              onOpenChange={r.setIsCreateOpen}
              form={r.form}
              setForm={r.setForm}
              onChange={r.handleFormChange}
              isSubmitting={r.isSubmitting}
              onSubmit={r.handleCreateReceipt}
            />

          </div>
        </div>
      </div>

      <ReceiptsTable
        receipts={r.receipts}
        total={r.total}
        page={r.page}
        totalPages={r.totalPages}
        isLoading={r.isLoading}
        downloadingReceipt={r.downloadingReceipt}
        emailingReceipt={r.emailingReceipt}
        onPageChange={r.setPage}
        onEmail={r.handleEmail}
        onDownload={r.handleDownload}
      />
    </div>
  );
}
