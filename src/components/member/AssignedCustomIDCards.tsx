"use client";

import { useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CustomIDCardPreview } from "@/components/dashboard/CustomIDCardPreview";
import { getCustomCardLabel, isCustomCardType, sanitizeCardFileName } from "@/logic/custom-card-layout";
import type { CustomIDCardRecord } from "@/schemas/id-cards";

const BADGE_STYLES: Record<string, string> = {
    OFFICIAL: "bg-emerald-50 text-emerald-800 border-emerald-200",
    SEVAK: "bg-orange-50 text-orange-700 border-orange-200",
    MEMBER_CARD: "bg-blue-50 text-blue-700 border-blue-200",
    VOLUNTEER: "bg-amber-50 text-amber-800 border-amber-200",
    STAFF: "bg-teal-50 text-teal-800 border-teal-200",
};

export function AssignedCustomIDCards() {
    const [cards, setCards] = useState<CustomIDCardRecord[]>([]);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    useEffect(() => {
        fetch("/api/id-cards/assigned")
            .then((r) => r.json())
            .then((d) => { if (d.success && Array.isArray(d.data)) setCards(d.data); })
            .catch(() => {});
    }, []);

    if (cards.length === 0) return null;

    const download = async (card: CustomIDCardRecord) => {
        setDownloadingId(card.id);
        try {
            const res = await fetch(`/api/id-cards/${card.id}/pdf`);
            if (!res.ok) { toast.error("Download failed"); return; }
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${sanitizeCardFileName(card.holderName)}_${sanitizeCardFileName(card.cardNumber)}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } catch {
            toast.error("Download failed");
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <div className="space-y-6">
            {cards.map((card) => {
                if (!isCustomCardType(card.cardType)) return null;
                const cardType = card.cardType;
                return (
                    <div key={card.id} className="space-y-4 rounded-3xl border border-slate-200/80 bg-white/80 p-4 sm:p-6 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <Badge className={BADGE_STYLES[cardType] || BADGE_STYLES.SEVAK}>
                                    {getCustomCardLabel(cardType)}
                                </Badge>
                                <span className="font-mono text-sm font-bold text-slate-800">{card.cardNumber}</span>
                            </div>
                            <Button
                                onClick={() => download(card)}
                                disabled={downloadingId === card.id}
                                className="min-h-10 bg-amber-600 text-white hover:bg-amber-700"
                            >
                                {downloadingId === card.id ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Downloading...</> : <><Download className="mr-2 h-4 w-4" />Download PDF</>}
                            </Button>
                        </div>
                        <CustomIDCardPreview
                            cardType={cardType}
                            cardNumber={card.cardNumber}
                            fullName={card.holderName || ""}
                            phone={card.holderPhone || ""}
                            bloodGroup={card.bloodGroup || ""}
                            designation={card.designation || ""}
                            expiryDate={card.expiryDate}
                            photoUrl={card.photoUrl}
                            qrCodeData={card.qrCodeData}
                        />
                    </div>
                );
            })}
        </div>
    );
}
