"use client";

import { Button } from "@/components/ui/button";
import { Download, Loader2, Save } from "lucide-react";
import { useOfflineIDCard } from "@/hooks/useOfflineIDCard";
import { OfflineIDCardForm } from "./OfflineIDCardForm";
import { IDCardPreviewCanvas } from "./IDCardPreviewCanvas";

export default function OfflineIDCardGenerator() {
  const card = useOfflineIDCard();

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-white/70 border border-white/60 rounded-3xl p-6 shadow-sm">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Offline ID Card Generator</h1>
          <p className="text-sm text-slate-500 mt-1">Create foundation member entry, auto-generate Member ID, and download ID card.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={card.handleSaveMember} disabled={card.savingMember || !card.canSaveMember || Boolean(card.savedMemberRecordId)} variant="outline">
            {card.savingMember ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : <><Save className="w-4 h-4 mr-2" />Save Member Entry</>}
          </Button>
          <Button onClick={card.handleDownloadPDF} disabled={card.downloading || !card.canDownload} className="bg-amber-600 hover:bg-amber-700 text-white">
            {card.downloading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Downloading...</> : <><Download className="w-4 h-4 mr-2" />Download PDF</>}
          </Button>
        </div>
      </div>

      <div className="grid xl:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
        <OfflineIDCardForm
          form={card.form}
          savedMemberRecordId={card.savedMemberRecordId}
          updateForm={card.updateForm}
          onMembershipTypeChange={(v) => card.setForm((prev) => ({ ...prev, membershipType: v }))}
          onPhotoFileSelected={card.onPhotoFileSelected}
        />

        <div className="space-y-3">
          <IDCardPreviewCanvas
            previewRef={card.previewRef}
            fullName={card.form.fullName}
            memberId={card.form.memberId}
            email={card.form.email}
            address={card.fullAddress}
            phone={card.form.phone || "-"}
            photoUrl={card.form.photoUrl}
            qrCodeData={card.qrCodeData}
            adminSignature={card.adminSignature}
            joinDate={card.form.joinDate}
            expiryDate={card.form.expiryDate}
          />
          <p className="text-xs text-slate-500 text-center">Card number: {card.cardNumber}</p>
          {card.loadingSignature ? (
            <p className="text-xs text-slate-400 text-center">Loading admin signature...</p>
          ) : !card.adminSignature ? (
            <p className="text-xs text-amber-700 text-center">Admin signature is not set in site settings. Card will be generated without signature.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
