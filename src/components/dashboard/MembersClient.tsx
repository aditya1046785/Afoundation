"use client";

import { Button } from "@/components/ui/button";
import { useMembersManagement } from "@/hooks/useMembersManagement";
import { MembersFilters, MembersTable } from "./MembersFiltersAndTable";
import { MemberDetailsDialog } from "./MemberDetailsDialog";
import { ListExportButton } from "./ListExportButton";

export function MembersClient({ pendingOnly = false, canApprove = true }: { pendingOnly?: boolean; canApprove?: boolean }) {
  const m = useMembersManagement(pendingOnly);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1">
          <MembersFilters
            search={m.search}
            onSearchChange={(v) => { m.setSearch(v); m.setPage(1); }}
            membershipType={m.membershipType}
            onTypeChange={(v) => { m.setMembershipType(v); m.setPage(1); }}
            isApproved={m.isApproved}
            onApprovedChange={(v) => { m.setIsApproved(v); m.setPage(1); }}
            pendingOnly={pendingOnly}
          />
        </div>
        <ListExportButton
          dataset={pendingOnly ? "pending_members" : "members"}
          label="Download List"
          filters={{ search: m.search, membershipType: m.membershipType, isApproved: pendingOnly ? undefined : m.isApproved }}
          hasActiveFilters={Boolean(m.search) || m.membershipType !== "all" || (!pendingOnly && m.isApproved !== "all")}
        />
      </div>

      {m.loadError && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {m.loadError}
          <Button variant="outline" onClick={m.fetchMembers}>Retry</Button>
        </div>
      )}

      <MembersTable
        members={m.members}
        total={m.total}
        page={m.page}
        totalPages={m.totalPages}
        isLoading={m.isLoading}
        loadError={m.loadError}
        pendingOnly={pendingOnly}
        canApprove={canApprove}
        reviewing={m.reviewing}
        deletingMemberId={m.deletingMemberId}
        onPageChange={m.setPage}
        onApprove={m.handleApprove}
        onReject={m.handleReject}
        onViewDetails={m.handleViewDetails}
        onDelete={m.handlePermanentDelete}
      />

      <MemberDetailsDialog
        open={m.isDetailsOpen}
        onOpenChange={m.setIsDetailsOpen}
        isLoading={m.isDetailsLoading}
        member={m.selectedMember}
        isEditing={m.isEditing}
        isSaving={m.isSaving}
        editForm={m.editForm}
        setEditForm={m.setEditForm}
        onStartEdit={() => m.setIsEditing(true)}
        onCancelEdit={() => m.setIsEditing(false)}
        onSave={m.handleSaveMember}
      />
    </div>
  );
}
