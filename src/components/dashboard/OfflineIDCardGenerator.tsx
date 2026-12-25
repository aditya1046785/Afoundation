"use client";

import { CheckCircle2, Download, ExternalLink, Loader2, Mail, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCustomIDCard } from "@/hooks/useCustomIDCard";
import { CustomIDCardForm } from "./CustomIDCardForm";
import { CustomIDCardPreview } from "./CustomIDCardPreview";
import { isCustomCardType } from "@/logic/custom-card-layout";
import type { CustomCardType } from "@/schemas/id-cards";

const TABS: { value: CustomCardType; label: string }[] = [
    { value: "SEVAK", label: "Sevak" },
    { value: "OFFICIAL", label: "Official" },
    { value: "MEMBER_CARD", label: "Member" },
    { value: "VOLUNTEER", label: "Volunteer" },
    { value: "STAFF", label: "Staff" },
];

export default function OfflineIDCardGenerator() {
    const c = useCustomIDCard();
    const activeType: CustomCardType = c.generated && isCustomCardType(c.generated.cardType)
        ? c.generated.cardType
        : c.form.cardType;

    return (
        <div className="mx-auto max-w-6xl space-y-5 pb-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-serif text-2xl font-bold text-slate-900">ID Card Generator</h1>
                {!c.generated ? (
                    <div className="flex max-w-full flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
                        {TABS.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() => c.switchType(tab.value)}
                                className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors ${
                                    c.form.cardType === tab.value ? "bg-[#023727] text-white" : "text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                ) : (
                    <Button variant="outline" onClick={c.reset} className="min-h-11 rounded-xl">
                        <Plus className="mr-1.5 h-4 w-4" />New Card
                    </Button>
                )}
            </div>

            {!c.generated ? (
                <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] items-start">
                    <CustomIDCardForm
                        form={c.form}
                        selectedMember={c.selectedMember}
                        generating={c.generating}
                        compressing={c.compressing}
                        onSelectMember={c.selectRegisteredMember}
                        onChange={c.updateField}
                        onPhotoSelect={c.onPhotoSelect}
                        onSubmit={c.handleGenerate}
                    />
                    <CustomIDCardPreview
                        cardType={c.form.cardType}
                        cardNumber=""
                        fullName={c.form.fullName}
                        phone={c.form.phone}
                        bloodGroup={c.form.bloodGroup}
                        designation={c.form.designation}
                        expiryDate={c.form.expiryDate}
                        photoUrl={c.form.photoUrl}
                        qrCodeData={null}
                    />
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] items-start">
                    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{activeType}</p>
                                <p className="font-mono text-xl font-bold text-slate-900">{c.generated.cardNumber}</p>
                            </div>
                            {c.linkedToDashboard && (
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
                                    <CheckCircle2 className="h-3.5 w-3.5" />Dashboard
                                </Badge>
                            )}
                        </div>

                        <Button
                            onClick={c.handleDownload}
                            disabled={c.downloading}
                            className="h-12 w-full rounded-xl bg-amber-600 text-base font-semibold text-white hover:bg-amber-700"
                        >
                            {c.downloading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Downloading...</> : <><Download className="mr-2 h-4 w-4" />Download PDF</>}
                        </Button>

                        {activeType !== "SEVAK" && (
                            <Button asChild variant="outline" className="h-11 w-full rounded-xl text-sm font-semibold">
                                <a href={`/verify?type=card&ref=${encodeURIComponent(c.generated.cardNumber)}`} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 h-4 w-4" />Verify Document
                                </a>
                            </Button>
                        )}

                        <div className="space-y-2 border-t border-slate-100 pt-4">
                            <Input
                                type="email"
                                inputMode="email"
                                value={c.targetEmail}
                                onChange={(e) => c.setTargetEmail(e.target.value)}
                                placeholder="recipient@email.com"
                                className="h-11 text-base"
                            />
                            <Button
                                variant="outline"
                                onClick={c.handleSendEmail}
                                disabled={c.sending || !c.targetEmail.trim()}
                                className="h-12 w-full rounded-xl text-base font-semibold"
                            >
                                {c.sending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</> : <><Mail className="mr-2 h-4 w-4" />Send Email</>}
                            </Button>
                        </div>
                    </div>

                    <CustomIDCardPreview
                        cardType={activeType}
                        cardNumber={c.generated.cardNumber}
                        fullName={c.generated.holderName}
                        phone={c.generated.holderPhone}
                        bloodGroup={c.generated.bloodGroup}
                        designation={c.generated.designation}
                        expiryDate={c.generated.expiryDate}
                        photoUrl={c.generated.photoUrl}
                        qrCodeData={c.generated.qrCodeData}
                    />
                </div>
            )}
        </div>
    );
}
