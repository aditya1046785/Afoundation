"use client";

import { useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CustomIDCardPreview } from "@/components/dashboard/CustomIDCardPreview";
import { sanitizeCardFileName } from "@/logic/custom-card-layout";
import type { CustomIDCardRecord } from "@/schemas/id-cards";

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
                const cardType = card.cardType === "OFFICIAL" ? "OFFICIAL" : "SEVAK";
                return (
                    <div key={card.id} className="space-y-4 rounded-3xl border border-slate-200/80 bg-white/80 p-4 sm:p-6 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <Badge className={cardType === "OFFICIAL" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-200"}>
                                    {cardType === "OFFICIAL" ? "Official" : "Sevak"}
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
