import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QrCode, Upload } from "lucide-react";
import type { OfflineCardFormState } from "@/hooks/useOfflineIDCard";

interface OfflineIDCardFormProps {
  form: OfflineCardFormState;
  savedMemberRecordId: string | null;
  updateForm: (key: keyof OfflineCardFormState, value: string) => void;
  onMembershipTypeChange: (value: OfflineCardFormState["membershipType"]) => void;
  onPhotoFileSelected: (file: File | null) => void;
}

/** Member details form for offline ID card generation and optional persistence. */
export function OfflineIDCardForm({
  form,
  savedMemberRecordId,
  updateForm,
  onMembershipTypeChange,
  onPhotoFileSelected,
}: OfflineIDCardFormProps) {
  return (
    <Card className="rounded-3xl border border-slate-200/70">
      <CardHeader><CardTitle className="text-base">Member Details</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name *</Label>
          <Input id="fullName" value={form.fullName} onChange={(e) => updateForm("fullName", e.target.value)} placeholder="Enter full name" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="memberId">Member ID (Auto)</Label>
            <Input id="memberId" value={form.memberId || "Will generate after save"} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="membershipType">Membership Type</Label>
            <Select value={form.membershipType} onValueChange={(v) => onMembershipTypeChange(v as OfflineCardFormState["membershipType"])}>
              <SelectTrigger id="membershipType"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="GENERAL">General</SelectItem>
                <SelectItem value="LIFETIME">Lifetime</SelectItem>
                <SelectItem value="HONORARY">Honorary</SelectItem>
                <SelectItem value="STUDENT">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input id="email" type="email" value={form.email} onChange={(e) => updateForm("email", e.target.value)} placeholder="member@example.com" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" value={form.phone} onChange={(e) => updateForm("phone", e.target.value)} placeholder="9876543210" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="position">Position In Foundation *</Label>
            <Input id="position" value={form.position} onChange={(e) => updateForm("position", e.target.value)} placeholder="Volunteer / Manager" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Address</Label>
          <Textarea id="address" value={form.address} onChange={(e) => updateForm("address", e.target.value)} placeholder="House no, street, area" className="min-h-20" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2"><Label htmlFor="city">City</Label><Input id="city" value={form.city} onChange={(e) => updateForm("city", e.target.value)} placeholder="City" /></div>
          <div className="space-y-2"><Label htmlFor="state">State</Label><Input id="state" value={form.state} onChange={(e) => updateForm("state", e.target.value)} placeholder="State" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2"><Label htmlFor="joinDate">Join Date</Label><Input id="joinDate" type="date" value={form.joinDate} onChange={(e) => updateForm("joinDate", e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="expiryDate">Expiry Date</Label><Input id="expiryDate" type="date" value={form.expiryDate} onChange={(e) => updateForm("expiryDate", e.target.value)} /></div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="photoUpload">Photo Upload</Label>
          <label htmlFor="photoUpload" className="h-10 border border-slate-200 rounded-md px-3 text-sm flex items-center cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4 mr-2 text-slate-500" />Select Photo
          </label>
          <Input id="photoUpload" type="file" accept="image/*" className="hidden" onChange={(e) => onPhotoFileSelected(e.target.files?.[0] || null)} />
          {form.photoUrl ? <p className="text-xs text-emerald-600 font-medium">Photo ready for card.</p> : <p className="text-xs text-slate-500">If no photo is selected, initials will appear on card.</p>}
        </div>
        <div className="pt-1 text-xs text-slate-500 flex items-center gap-1.5">
          <QrCode className="w-3.5 h-3.5" />QR code is generated automatically from Member ID.
        </div>
        {savedMemberRecordId ? (
          <p className="text-xs font-medium text-emerald-700">Member entry saved in foundation records.</p>
        ) : (
          <p className="text-xs text-amber-700">Save member entry first to auto-generate Member ID.</p>
        )}
      </CardContent>
    </Card>
  );
}
