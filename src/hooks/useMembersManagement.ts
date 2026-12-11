"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  buildMemberUpdatePayload,
  EMPTY_EDIT_FORM,
  toEditMemberForm,
  type EditMemberForm,
  type MemberDetails,
  type MemberListItem,
} from "@/types/members-ui";

/** Manage member list fetching, approval actions, details loading, editing, and permanent deletion. */
export function useMembersManagement(pendingOnly: boolean) {
  const [members, setMembers] = useState<MemberListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [membershipType, setMembershipType] = useState("all");
  const [isApproved, setIsApproved] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberDetails | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingMemberId, setDeletingMemberId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditMemberForm>(EMPTY_EDIT_FORM);
  const pageSize = 10;

  const fetchMembers = useCallback(async () => {
    setIsLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString(),
      search,
      ...(membershipType !== "all" && { membershipType }),
      ...(pendingOnly ? { isApproved: "false", isActive: "true" } : isApproved !== "all" ? { isApproved } : {}),
    });
    setLoadError(null);
    try {
      const res = await fetch(`/api/members?${params}`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Unable to load members.");
      if (page > 1 && data.data.members.length === 0) setPage(page - 1);
      else { setMembers(data.data.members); setTotal(data.data.total); }
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to load members.");
    } finally { setIsLoading(false); }
  }, [page, search, membershipType, isApproved, pendingOnly]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  const reviewMember = async (memberId: string, action: "approve" | "reject") => {
    const reason = action === "reject" ? prompt("Reason for rejection (optional):") : undefined;
    if (reason === null) return;
    setReviewing(true);
    try {
      const res = await fetch(`/api/members/${memberId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Unable to review member.");
      toast.success(data.message || (action === "approve" ? "Member approved!" : "Member rejected."));
      await fetchMembers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to review member.");
    } finally { setReviewing(false); }
  };

  const handlePermanentDelete = async (member: MemberListItem) => {
    const confirmed = window.confirm(`Delete ${member.user.name} (${member.memberId}) permanently? This cannot be undone.`);
    if (!confirmed) return;
    try {
      setDeletingMemberId(member.id);
      const res = await fetch(`/api/members/${member.id}?permanent=true`, { method: "DELETE" });
      const data = await res.json();
      if (!data.success) { toast.error(data.error || "Failed to delete member."); return; }
      toast.success("Member deleted permanently.");
      await fetchMembers();
    } catch { toast.error("Failed to delete member."); }
    finally { setDeletingMemberId(null); }
  };

  const loadMemberDetails = async (memberId: string) => {
    const res = await fetch(`/api/members/${memberId}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to load member details.");
    const member: MemberDetails = data.data;
    setSelectedMember(member);
    setEditForm(toEditMemberForm(member));
  };

  const handleViewDetails = async (memberId: string) => {
    try {
      setIsDetailsOpen(true);
      setIsDetailsLoading(true);
      setSelectedMember(null);
      setIsEditing(false);
      setEditForm(EMPTY_EDIT_FORM);
      await loadMemberDetails(memberId);
    } catch { toast.error("Failed to load member details."); }
    finally { setIsDetailsLoading(false); }
  };

  const handleSaveMember = async () => {
    if (!selectedMember) return;
    if (!editForm.name.trim()) { toast.error("Name is required."); return; }
    try {
      setIsSaving(true);
      const res = await fetch(`/api/members/${selectedMember.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildMemberUpdatePayload(editForm)),
      });
      const data = await res.json();
      if (!data.success) { toast.error(data.error || "Failed to update member."); return; }
      await loadMemberDetails(selectedMember.id);
      await fetchMembers();
      setIsEditing(false);
      toast.success("Member updated successfully.");
    } catch { toast.error("Failed to update member."); }
    finally { setIsSaving(false); }
  };

  return {
    members, total, page, setPage, search, setSearch, membershipType, setMembershipType,
    isApproved, setIsApproved, isLoading, reviewing, loadError, isDetailsOpen, setIsDetailsOpen,
    isDetailsLoading, selectedMember, isEditing, setIsEditing, isSaving, deletingMemberId,
    editForm, setEditForm, totalPages: Math.ceil(total / pageSize), fetchMembers,
    handleApprove: (id: string) => reviewMember(id, "approve"),
    handleReject: (id: string) => reviewMember(id, "reject"),
    handlePermanentDelete, handleViewDetails, handleSaveMember,
  };
}
