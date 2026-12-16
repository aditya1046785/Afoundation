"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListExportDialog } from "@/components/dashboard/ListExportDialog";
import type { ExportDatasetId, ExportFilterParams } from "@/types/admin-export";

interface ListExportButtonProps {
  dataset: ExportDatasetId;
  label?: string;
  filters?: Omit<ExportFilterParams, "scope" | "dateFrom" | "dateTo">;
  hasActiveFilters?: boolean;
  className?: string;
}

export function ListExportButton({
  dataset,
  label = "Export",
  filters,
  hasActiveFilters = false,
  className,
}: ListExportButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className={className ?? "gap-1.5 bg-white border-slate-200 text-slate-700 hover:bg-slate-50"}
      >
        <Download className="w-4 h-4" />
        <span>{label}</span>
      </Button>
      {open && (
        <ListExportDialog
          open={open}
          onOpenChange={setOpen}
          dataset={dataset}
          filters={filters}
          hasActiveFilters={hasActiveFilters}
        />
      )}
    </>
  );
}
