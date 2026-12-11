import type { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";
import { MEMBERSHIP_LABELS } from "@/lib/constants";
import type { EditMemberForm, MemberDetails } from "@/types/members-ui";

function BasicInfoSection({ member, isEditing, editForm, setEditForm }: {
  member: MemberDetails; isEditing: boolean; editForm: EditMemberForm; setEditForm: Dispatch<SetStateAction<EditMemberForm>>;
}) {
  return (
    <div>
      <h4 className="font-semibold text-brand-neutral-900 mb-2">Basic Info</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-brand-neutral-600">
        <p><span className="font-medium text-brand-neutral-800">Name:</span>{" "}
          {isEditing ? <Input value={editForm.name} onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))} className="mt-1" /> : member.user.name}</p>
        <p><span className="font-medium text-brand-neutral-800">Email:</span> {member.user.email}</p>
        <p><span className="font-medium text-brand-neutral-800">Phone:</span>{" "}
          {isEditing ? <Input value={editForm.phone} onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))} className="mt-1" /> : (member.user.phone || "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">Position:</span>{" "}
          {isEditing ? <Input value={editForm.position} onChange={(e) => setEditForm((p) => ({ ...p, position: e.target.value }))} className="mt-1" placeholder="Volunteer, Manager, etc." /> : (member.user.position || "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">Member ID:</span> {member.memberId}</p>
        <p><span className="font-medium text-brand-neutral-800">Status:</span> {member.isApproved ? "Approved" : "Pending"}</p>
        <p><span className="font-medium text-brand-neutral-800">Account:</span> {member.user.isActive ? "Active" : "Inactive"}</p>
        <p><span className="font-medium text-brand-neutral-800">Type:</span>{" "}
          {isEditing ? (
            <Select value={editForm.membershipType} onValueChange={(v) => setEditForm((p) => ({ ...p, membershipType: v as EditMemberForm["membershipType"] }))}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(MEMBERSHIP_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
            </Select>
          ) : (MEMBERSHIP_LABELS[member.membershipType as keyof typeof MEMBERSHIP_LABELS] || member.membershipType)}</p>
        <p><span className="font-medium text-brand-neutral-800">Joined:</span> {formatDate(new Date(member.joinDate))}</p>
      </div>
    </div>
  );
}

function ProfileInfoSection({ member, isEditing, editForm, setEditForm }: {
  member: MemberDetails; isEditing: boolean; editForm: EditMemberForm; setEditForm: Dispatch<SetStateAction<EditMemberForm>>;
}) {
  return (
    <div>
      <h4 className="font-semibold text-brand-neutral-900 mb-2">Profile Info</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-brand-neutral-600">
        <p><span className="font-medium text-brand-neutral-800">Father Name:</span> {isEditing ? <Input value={editForm.fatherName} onChange={(e) => setEditForm((p) => ({ ...p, fatherName: e.target.value }))} className="mt-1" /> : (member.fatherName || "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">Date of Birth:</span> {isEditing ? <Input type="date" value={editForm.dateOfBirth} onChange={(e) => setEditForm((p) => ({ ...p, dateOfBirth: e.target.value }))} className="mt-1" /> : (member.dateOfBirth ? formatDate(new Date(member.dateOfBirth)) : "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">Gender:</span> {isEditing ? (
          <select value={editForm.gender} onChange={(e) => setEditForm((p) => ({ ...p, gender: e.target.value as EditMemberForm["gender"] }))} className="mt-1 h-10 w-full rounded-md border border-brand-neutral-200 bg-white px-3 text-sm">
            <option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
          </select>
        ) : (member.gender || "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">Occupation:</span> {isEditing ? <Input value={editForm.occupation} onChange={(e) => setEditForm((p) => ({ ...p, occupation: e.target.value }))} className="mt-1" /> : (member.occupation || "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">Aadhar:</span> {isEditing ? <Input value={editForm.aadharNumber} onChange={(e) => setEditForm((p) => ({ ...p, aadharNumber: e.target.value }))} className="mt-1" /> : (member.aadharNumber || "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">Pincode:</span> {isEditing ? <Input value={editForm.pincode} onChange={(e) => setEditForm((p) => ({ ...p, pincode: e.target.value }))} className="mt-1" /> : (member.pincode || "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">City:</span> {isEditing ? <Input value={editForm.city} onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))} className="mt-1" /> : (member.city || "-")}</p>
        <p><span className="font-medium text-brand-neutral-800">State:</span> {isEditing ? <Input value={editForm.state} onChange={(e) => setEditForm((p) => ({ ...p, state: e.target.value }))} className="mt-1" /> : (member.state || "-")}</p>
      </div>
      <div className="text-brand-neutral-600 mt-2">
        <span className="font-medium text-brand-neutral-800">Address:</span>{" "}
        {isEditing ? <Textarea value={editForm.address} onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))} className="mt-1" /> : (member.address || "-")}
      </div>
    </div>
  );
}

/** Modal dialog for viewing and editing a member's full profile and activity counts. */
export function MemberDetailsDialog(props: {
  open: boolean; onOpenChange: (open: boolean) => void; isLoading: boolean;
  member: MemberDetails | null; isEditing: boolean; isSaving: boolean;
  editForm: EditMemberForm; setEditForm: Dispatch<SetStateAction<EditMemberForm>>;
  onStartEdit: () => void; onCancelEdit: () => void; onSave: () => void;
}) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Member Details</DialogTitle>
          <DialogDescription>Complete profile and activity details for the selected member.</DialogDescription>
        </DialogHeader>
        {props.isLoading ? (
          <div className="space-y-3 py-2">{[...Array(6)].map((_, i) => <div key={i} className="h-4 bg-brand-neutral-100 rounded animate-pulse" />)}</div>
        ) : !props.member ? (
          <p className="text-sm text-brand-neutral-500">No details available.</p>
        ) : (
          <div className="space-y-6 text-sm">
            <div className="flex items-center justify-end gap-2">
              {props.isEditing ? (
                <><Button variant="outline" onClick={props.onCancelEdit} disabled={props.isSaving}>Cancel</Button><Button onClick={props.onSave} disabled={props.isSaving}>{props.isSaving ? "Saving..." : "Save Changes"}</Button></>
              ) : (
                <Button onClick={props.onStartEdit}>Edit Member</Button>
              )}
            </div>
            <BasicInfoSection member={props.member} isEditing={props.isEditing} editForm={props.editForm} setEditForm={props.setEditForm} />
            <ProfileInfoSection member={props.member} isEditing={props.isEditing} editForm={props.editForm} setEditForm={props.setEditForm} />
            <div>
              <h4 className="font-semibold text-brand-neutral-900 mb-2">Activity Summary</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-brand-neutral-600">
                <p><span className="font-medium text-brand-neutral-800">Donations:</span> {props.member.donations.length}</p>
                <p><span className="font-medium text-brand-neutral-800">Certificates:</span> {props.member.certificates.length}</p>
                <p><span className="font-medium text-brand-neutral-800">ID Cards:</span> {props.member.idCards.length}</p>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
