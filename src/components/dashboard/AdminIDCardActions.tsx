"use client";

import { useState } from "react";
import { Download, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { sanitizeCardFileName } from "@/logic/custom-card-layout";

type Props = {
    cardId: string;
    cardNumber: string;
    holderName: string;
    defaultEmail?: string;
};

export function AdminIDCardActions({ cardId, cardNumber, holderName, defaultEmail = "" }: Props) {
    const [open, setOpen] = useState(false);
    const [email, setEmail] = useState(defaultEmail);
    const [downloading, setDownloading] = useState(false);
    const [sending, setSending] = useState(false);

    const onDownload = async () => {
        setDownloading(true);
        try {
            const res = await fetch(`/api/id-cards/${cardId}/pdf`);
            if (!res.ok) { toast.error("Download failed"); return; }
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${sanitizeCardFileName(holderName)}_${sanitizeCardFileName(cardNumber)}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } catch {
            toast.error("Download failed");
        } finally {
            setDownloading(false);
        }
    };

    const onSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;
        setSending(true);
        try {
            const res = await fetch(`/api/id-cards/${cardId}/send`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ to: email.trim() }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) { toast.error(json.error || "Send failed"); return; }
            toast.success(json.message || "Email sent");
            setOpen(false);
        } catch {
            toast.error("Send failed");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" onClick={onDownload} disabled={downloading} className="h-9 px-2.5" aria-label="Download PDF">
                {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9 px-2.5" aria-label="Send Email">
                        <Mail className="h-4 w-4" />
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Send {cardNumber}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={onSend} className="space-y-3">
                        <Input
                            type="email"
                            inputMode="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="recipient@email.com"
                            required
                            className="h-11 text-base"
                        />
                        <Button type="submit" disabled={sending} className="h-11 w-full bg-[#023727] text-white hover:bg-[#04523b]">
                            {sending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</> : "Send Email"}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
