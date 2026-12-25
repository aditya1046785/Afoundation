"use client";

import { Camera, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BLOOD_GROUPS, type RegisteredMemberOption } from "@/schemas/id-cards";
import type { CustomCardFormState } from "@/hooks/useCustomIDCard";
import { RegisteredMemberPicker } from "./RegisteredMemberPicker";

type Props = {
    form: CustomCardFormState;
    selectedMember: RegisteredMemberOption | null;
    generating: boolean;
    compressing: boolean;
    onSelectMember: (member: RegisteredMemberOption | null) => void;
    onChange: (key: keyof CustomCardFormState, value: string) => void;
    onPhotoSelect: (file: File | null) => void;
    onSubmit: () => void;
};

export function CustomIDCardForm({
    form,
    selectedMember,
    generating,
    compressing,
    onSelectMember,
    onChange,
    onPhotoSelect,
    onSubmit,
}: Props) {
    const isOfficial = form.cardType === "OFFICIAL";
    const isStaff = form.cardType === "STAFF";
    const isSevak = form.cardType === "SEVAK";
    const needsRoleField = isOfficial || isStaff;

    return (
        <form
            onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
            className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm"
        >
            {isOfficial && (
                <RegisteredMemberPicker selectedMember={selectedMember} onSelect={onSelectMember} />
            )}

            <div className="flex items-center gap-3">
                <label
                    htmlFor="custom-card-photo"
                    className="flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50"
                >
                    {form.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={form.photoUrl} alt="Preview" className="h-full w-full object-cover" />
                    ) : compressing ? (
                        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                    ) : (
                        <Camera className="h-5 w-5 text-slate-400" />
                    )}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                    <label
                        htmlFor="custom-card-photo"
                        className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        {form.photoUrl ? "Change Photo" : "Upload Photo"}
                    </label>
                    {form.photoUrl && (
                        <button
                            type="button"
                            onClick={() => onChange("photoUrl", "")}
                            className="inline-flex min-h-11 items-center rounded-xl px-2.5 text-slate-400 hover:text-slate-600"
                            aria-label="Remove photo"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                    <input
                        id="custom-card-photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => { onPhotoSelect(e.target.files?.[0] || null); e.target.value = ""; }}
                    />
                </div>
            </div>

            {needsRoleField && (
                <div className="space-y-1.5">
                    <Label htmlFor="cc-designation">{isStaff ? "Department *" : "Designation *"}</Label>
                    <Input
                        id="cc-designation"
                        value={form.designation}
                        onChange={(e) => onChange("designation", e.target.value)}
                        placeholder={isStaff ? "Administration" : "Secretary"}
                        maxLength={50}
                        required
                        className="h-11 text-base"
                    />
                </div>
            )}

            <div className="space-y-1.5">
                <Label htmlFor="cc-name">Name *</Label>
                <Input
                    id="cc-name"
                    value={form.fullName}
                    onChange={(e) => onChange("fullName", e.target.value)}
                    placeholder="Full name"
                    maxLength={60}
                    required
                    className="h-11 text-base"
                />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label htmlFor="cc-phone">Mobile *</Label>
                    <Input
                        id="cc-phone"
                        type="tel"
                        inputMode="tel"
                        value={form.phone}
                        onChange={(e) => onChange("phone", e.target.value)}
                        placeholder="9876543210"
                        maxLength={20}
                        required
                        className="h-11 text-base"
                    />
                </div>
                {isSevak ? (
                    <div className="space-y-1.5">
                        <Label htmlFor="cc-blood">Blood Group</Label>
                        <Select value={form.bloodGroup} onValueChange={(v) => onChange("bloodGroup", v)}>
                            <SelectTrigger id="cc-blood" className="h-11 text-base">
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                                {BLOOD_GROUPS.map((bg) => (
                                    <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                ) : (
                    <div className="space-y-1.5">
                        <Label htmlFor="cc-expiry">Valid Until</Label>
                        <Input
                            id="cc-expiry"
                            type="date"
                            value={form.expiryDate}
                            onChange={(e) => onChange("expiryDate", e.target.value)}
                            className="h-11 text-base"
                        />
                    </div>
                )}
            </div>

            <div className="space-y-1.5">
                <Label htmlFor="cc-email">Email (Optional)</Label>
                <Input
                    id="cc-email"
                    type="email"
                    inputMode="email"
                    value={form.email}
                    onChange={(e) => onChange("email", e.target.value)}
                    placeholder="name@example.com"
                    maxLength={254}
                    className="h-11 text-base"
                />
            </div>

            <Button
                type="submit"
                disabled={generating || compressing || (isOfficial && !selectedMember)}
                className="h-12 w-full rounded-xl bg-[#023727] text-base font-semibold text-white hover:bg-[#04523b]"
            >
                {generating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</> : "Generate"}
            </Button>
        </form>
    );
}
