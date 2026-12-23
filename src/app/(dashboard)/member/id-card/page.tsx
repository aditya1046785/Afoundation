"use client";

import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { CreditCard, Download, Loader2 } from "lucide-react";
import { useMemberIDCard } from "@/hooks/useMemberIDCard";
import { IDCardPreviewCanvas } from "@/components/dashboard/IDCardPreviewCanvas";
import { MemberIDCardAboutPanel, MemberIDCardEmptyState } from "@/components/member/MemberIDCardViews";
import { AssignedCustomIDCards } from "@/components/member/AssignedCustomIDCards";

export default function MemberIDCardPage() {
  const { data: session } = useSession();
  const card = useMemberIDCard();

  if (card.loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-8 bg-slate-100 rounded w-40 animate-pulse" />
        <div className="h-96 bg-slate-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!card.profile) {
    const isAdmin = session?.user?.role === "SUPER_ADMIN" || session?.user?.role === "ADMIN";
    return (
      <div className="max-w-4xl mx-auto py-8 space-y-6">
        <AssignedCustomIDCards />
        <div className="py-12 text-center">
          <CreditCard className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-slate-400 mb-2">No member profile linked to your account.</p>
          <p className="text-slate-400 text-sm">
            {isAdmin ? "As an admin, you don't have a member profile." : "Please contact admin to set up your membership profile."}
          </p>
        </div>
      </div>
    );
  }

  const profile = card.profile;
  const idCard = profile.idCards?.[0] || null;
  const addr = [profile.address, profile.city, profile.state].filter(Boolean).join(", ") || "—";

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-white/60 backdrop-blur-xl border border-white/50 p-8 rounded-3xl shadow-sm">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">My ID Card</h1>
          <p className="text-slate-500 text-sm mt-2">Your digital membership identity</p>
        </div>
        {idCard && (
          <Button variant="outline" onClick={card.handleDownloadPDF} disabled={card.downloading} className="bg-white/80 border-slate-200 font-semibold text-amber-700 hover:bg-amber-50">
            {card.downloading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Downloading...</> : <><Download className="w-4 h-4 mr-2" />Download PDF</>}
          </Button>
        )}
      </div>

      <AssignedCustomIDCards />
      {idCard ? (
        <div className="flex flex-col xl:flex-row gap-8 items-start pt-2">
          <div className="flex-1">
            <IDCardPreviewCanvas
              previewRef={card.previewRef}
              fullName={profile.user.name}
              memberId={profile.memberId}
              email={profile.user.email}
              address={addr}
              phone={profile.user.phone || "—"}
              photoUrl={profile.user.image}
              qrCodeData={idCard.qrCodeData}
              adminSignature={card.adminSignature}
              joinDate={profile.joinDate}
              expiryDate={idCard.expiryDate}
              addressTop={727}
              photoCrossOrigin="anonymous"
              labelClassName="flex mx-auto mt-3"
            />
          </div>
          <MemberIDCardAboutPanel profile={profile} idCard={idCard} />
        </div>
      ) : (
        <MemberIDCardEmptyState isApproved={profile.isApproved} generating={card.generating} onGenerate={card.generateIDCard} />
      )}
    </div>
  );
}
