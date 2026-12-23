"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { defaultExpiryForCardType, getCustomCardLayout, sanitizeCardFileName } from "@/logic/custom-card-layout";
import { compressCardPhoto } from "@/logic/photo-compress";
import type { CustomCardType, CustomIDCardRecord, RegisteredMemberOption } from "@/schemas/id-cards";

export type CustomCardFormState = {
    cardType: CustomCardType;
    memberId: string;
    fullName: string;
    phone: string;
    email: string;
    bloodGroup: string;
    designation: string;
    expiryDate: string;
    photoUrl: string;
};

function initialForm(cardType: CustomCardType = "SEVAK"): CustomCardFormState {
    return {
        cardType,
        memberId: "",
        fullName: "",
        phone: "",
        email: "",
        bloodGroup: "",
        designation: "",
        expiryDate: defaultExpiryForCardType(cardType),
        photoUrl: "",
    };
}

export function useCustomIDCard() {
    const [form, setForm] = useState<CustomCardFormState>(() => initialForm("SEVAK"));
    const [selectedMember, setSelectedMember] = useState<RegisteredMemberOption | null>(null);
    const [generated, setGenerated] = useState<CustomIDCardRecord | null>(null);
    const [linkedToDashboard, setLinkedToDashboard] = useState(false);
    const [targetEmail, setTargetEmail] = useState("");
    const [compressing, setCompressing] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [sending, setSending] = useState(false);
    const rawPhotoRef = useRef<File | null>(null);

    const cropFileForType = async (file: File, cardType: CustomCardType) => {
        const { photo } = getCustomCardLayout(cardType);
        setCompressing(true);
        try {
            const dataUrl = await compressCardPhoto(file, photo.w * 2, photo.h * 2);
            setForm((prev) => ({ ...prev, photoUrl: dataUrl }));
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Photo error");
        } finally {
            setCompressing(false);
        }
    };

    const switchType = (cardType: CustomCardType) => {
        if (generated) return;
        setSelectedMember(null);
        setForm((prev) => ({
            ...prev,
            cardType,
            memberId: "",
            expiryDate: defaultExpiryForCardType(cardType),
        }));
        if (rawPhotoRef.current) void cropFileForType(rawPhotoRef.current, cardType);
    };

    const selectRegisteredMember = (member: RegisteredMemberOption | null) => {
        setSelectedMember(member);
        if (!member) {
            setForm((prev) => ({ ...prev, memberId: "" }));
            return;
        }
        rawPhotoRef.current = null;
        setForm((prev) => ({
            ...prev,
            memberId: member.id,
            fullName: member.name,
            email: member.email,
            phone: member.phone || prev.phone,
            designation: member.position || prev.designation,
            photoUrl: member.photoUrl || prev.photoUrl,
        }));
    };

    const updateField = (key: keyof CustomCardFormState, value: string) => {
        if (key === "photoUrl" && !value) rawPhotoRef.current = null;
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const onPhotoSelect = async (file: File | null) => {
        if (!file) return;
        rawPhotoRef.current = file;
        await cropFileForType(file, form.cardType);
    };

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const res = await fetch("/api/id-cards/custom", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                toast.error(json.error || "Failed to generate");
                return;
            }
            const record = json.data as CustomIDCardRecord;
            setGenerated(record);
            setLinkedToDashboard(Boolean(json.linkedToDashboard));
            setTargetEmail(record.holderEmail || form.email || "");
            toast.success(`Generated ${record.cardNumber}`);
        } catch {
            toast.error("Network error");
        } finally {
            setGenerating(false);
        }
    };

    const handleDownload = async () => {
        if (!generated) return;
        setDownloading(true);
        try {
            const res = await fetch(`/api/id-cards/${generated.id}/pdf`);
            if (!res.ok) { toast.error("Download failed"); return; }
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${sanitizeCardFileName(generated.holderName)}_${sanitizeCardFileName(generated.cardNumber)}.pdf`;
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

    const handleSendEmail = async () => {
        if (!generated || !targetEmail.trim()) { toast.error("Enter email"); return; }
        setSending(true);
        try {
            const res = await fetch(`/api/id-cards/${generated.id}/send`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ to: targetEmail.trim() }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) { toast.error(json.error || "Send failed"); return; }
            toast.success(json.message || "Email sent");
        } catch {
            toast.error("Send failed");
        } finally {
            setSending(false);
        }
    };

    const reset = () => {
        rawPhotoRef.current = null;
        setSelectedMember(null);
        setGenerated(null);
        setLinkedToDashboard(false);
        setTargetEmail("");
        setForm(initialForm(form.cardType));
    };

    return {
        form, selectedMember, generated, linkedToDashboard, targetEmail, setTargetEmail,
        compressing, generating, downloading, sending,
        switchType, selectRegisteredMember, updateField, onPhotoSelect, handleGenerate, handleDownload, handleSendEmail, reset,
    };
}
