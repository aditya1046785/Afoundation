import { Search, CheckCircle, XCircle, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/utils";
import { MEMBERSHIP_LABELS } from "@/lib/constants";
import type { MemberListItem } from "@/types/members-ui";

/** Search and membership/approval filter bar. */
export function MembersFilters({
  search, onSearchChange, membershipType, onTypeChange, isApproved, onApprovedChange, pendingOnly,
}: {
  search: string; onSearchChange: (v: string) => void;
  membershipType: string; onTypeChange: (v: string) => void;
  isApproved: string; onApprovedChange: (v: string) => void;
  pendingOnly: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4 border border-brand-neutral-100">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-neutral-400" />
          <Input placeholder="Search by name, email, or member ID..." className="pl-9" value={search} onChange={(e) => onSearchChange(e.target.value)} />
        </div>
        <Select value={membershipType} onValueChange={onTypeChange}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {Object.entries(MEMBERSHIP_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        {!pendingOnly && (
          <Select value={isApproved} onValueChange={onApprovedChange}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="true">Approved</SelectItem>
              <SelectItem value="false">Pending</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}

function MemberRowActions({
  member, pendingOnly, canApprove, reviewing, deletingMemberId, onApprove, onReject, onViewDetails, onDelete,
}: {
  member: MemberListItem; pendingOnly: boolean; canApprove: boolean;
  reviewing: boolean; deletingMemberId: string | null;
  onApprove: (id: string) => void; onReject: (id: string) => void;
  onViewDetails: (id: string) => void; onDelete: (m: MemberListItem) => void;
}) {
  const isProtectedAccount = ["SUPER_ADMIN", "ADMIN"].includes(member.user.role || "");
  return (
    <TableCell className="text-right">
      {pendingOnly && canApprove && (
        <span className="mr-2 inline-flex gap-2">
          <Button size="sm" disabled={reviewing} onClick={() => onApprove(member.id)}>Approve</Button>
          <Button size="sm" variant="outline" disabled={reviewing} onClick={() => onReject(member.id)}>Reject</Button>
        </span>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Actions for ${member.user.name}`}>
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {!pendingOnly && !member.isApproved && canApprove && (
            <>
              <DropdownMenuItem disabled={reviewing} onClick={() => onApprove(member.id)} className="text-emerald-700"><CheckCircle className="w-4 h-4 mr-2" /> Approve</DropdownMenuItem>
              <DropdownMenuItem disabled={reviewing} onClick={() => onReject(member.id)} className="text-red-600"><XCircle className="w-4 h-4 mr-2" /> Reject</DropdownMenuItem>
            </>
          )}
          <DropdownMenuItem onClick={() => onViewDetails(member.id)}><Eye className="w-4 h-4 mr-2" /> View Details</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onDelete(member)} disabled={deletingMemberId === member.id || isProtectedAccount} className="text-red-600 focus:text-red-700">
            <Trash2 className="w-4 h-4 mr-2" />
            {isProtectedAccount ? "Delete Disabled (Admin Account)" : deletingMemberId === member.id ? "Deleting..." : "Delete Permanently"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </TableCell>
  );
}

/** Paginated member table with loading skeleton, error state, and row actions. */
export function MembersTable(props: {
  members: MemberListItem[]; total: number; page: number; totalPages: number;
  isLoading: boolean; loadError: string | null; pendingOnly: boolean; canApprove: boolean;
  reviewing: boolean; deletingMemberId: string | null;
  onPageChange: (next: number) => void; onApprove: (id: string) => void; onReject: (id: string) => void;
  onViewDetails: (id: string) => void; onDelete: (m: MemberListItem) => void;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-brand-neutral-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-brand-neutral-100 flex items-center justify-between">
        <p className="text-sm text-brand-neutral-500">Showing {props.members.length} of {props.total} members</p>
      </div>
      <div className="overflow-x-auto"><Table>
        <TableHeader><TableRow className="bg-brand-neutral-50">
          <TableHead className="text-xs font-semibold text-brand-neutral-600">Member</TableHead>
          <TableHead className="text-xs font-semibold text-brand-neutral-600">Member ID</TableHead>
          <TableHead className="text-xs font-semibold text-brand-neutral-600">Type</TableHead>
          <TableHead className="text-xs font-semibold text-brand-neutral-600">Status</TableHead>
          <TableHead className="text-xs font-semibold text-brand-neutral-600">Joined</TableHead>
          <TableHead className="text-xs font-semibold text-brand-neutral-600 text-right">Actions</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {props.isLoading ? [...Array(5)].map((_, i) => (
            <TableRow key={i}>{[...Array(6)].map((_, j) => <TableCell key={j}><div className="h-4 bg-brand-neutral-100 rounded animate-pulse" /></TableCell>)}</TableRow>
          )) : props.loadError ? (
            <TableRow><TableCell colSpan={6} className="py-10 text-center text-neutral-500">Members could not be loaded. Please retry.</TableCell></TableRow>
          ) : props.members.length === 0 ? (
            <TableRow><TableCell colSpan={6} className="text-center text-brand-neutral-400 py-10">{props.pendingOnly ? "No pending registrations match this view." : "No members found"}</TableCell></TableRow>
          ) : props.members.map((member) => (
            <TableRow key={member.id} className="hover:bg-brand-neutral-50">
              <TableCell><div><p className="font-medium text-brand-neutral-800 text-sm">{member.user.name}</p><p className="text-xs text-brand-neutral-400">{member.user.email}</p></div></TableCell>
              <TableCell><code className="text-xs bg-brand-neutral-100 px-2 py-0.5 rounded">{member.memberId}</code></TableCell>
              <TableCell><Badge variant="outline" className="text-xs">{MEMBERSHIP_LABELS[member.membershipType as keyof typeof MEMBERSHIP_LABELS] || member.membershipType}</Badge></TableCell>
              <TableCell><Badge className={`text-xs border ${member.isApproved ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-200"}`}>{member.isApproved ? "Approved" : "Pending"}</Badge></TableCell>
              <TableCell className="text-xs text-brand-neutral-500">{formatDate(new Date(member.createdAt))}</TableCell>
              <MemberRowActions member={member} pendingOnly={props.pendingOnly} canApprove={props.canApprove} reviewing={props.reviewing} deletingMemberId={props.deletingMemberId} onApprove={props.onApprove} onReject={props.onReject} onViewDetails={props.onViewDetails} onDelete={props.onDelete} />
            </TableRow>
          ))}
        </TableBody>
      </Table></div>
      {props.totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-4 border-t border-brand-neutral-100">
          <p className="text-xs text-brand-neutral-400">Page {props.page} of {props.totalPages}</p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => props.onPageChange(Math.max(1, props.page - 1))} disabled={props.page === 1}>Previous</Button>
            <Button size="sm" variant="outline" onClick={() => props.onPageChange(Math.min(props.totalPages, props.page + 1))} disabled={props.page === props.totalPages}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
