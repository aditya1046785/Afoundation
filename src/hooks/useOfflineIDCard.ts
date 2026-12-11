"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  buildOfflineCardQrPayload,
  dateInputValue,
  exportCardElementToPdf,
  sanitizeIntMonths,
} from "@/logic/id-card-export";

export type OfflineCardFormState = {
  fullName: string;
  memberId: string;
  membershipType: "GENERAL" | "LIFETIME" | "HONORARY" | "STUDENT";
  email: string;
  phone: string;
  position: string;
  address: string;
  city: string;
  state: string;
  joinDate: string;
  expiryDate: string;
  photoUrl: string;
};

function createInitialForm(): OfflineCardFormState {
  return {
    fullName: "",
    memberId: "",
    membershipType: "GENERAL",
    email: "",
    phone: "",
    position: "",
    address: "",
    city: "",
    state: "",
    joinDate: dateInputValue(0),
    expiryDate: dateInputValue(365),
    photoUrl: "",
  };
}

async function persistOfflineMember(form: OfflineCardFormState) {
  const createRes = await fetch("/api/members", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      position: form.position.trim(),
      membershipType: form.membershipType,
      address: form.address.trim() || undefined,
      city: form.city.trim() || undefined,
      state: form.state.trim() || undefined,
      photo: form.photoUrl || undefined,
      isApproved: true,
    }),
  });
  return createRes.json();
}

async function issueOfflineMemberCard(memberRecordId: string, joinDate: string, expiryDate: string) {
  const months = sanitizeIntMonths(joinDate, expiryDate);
  const cardRes = await fetch("/api/id-cards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ memberId: memberRecordId, expiryMonths: months }),
  });
  return cardRes.json();
}

/** State, QR generation, optional member/card persistence, and PDF export for offline ID cards. */
export function useOfflineIDCard() {
  const [adminSignature, setAdminSignature] = useState("");
  const [loadingSignature, setLoadingSignature] = useState(true);
  const [savingMember, setSavingMember] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [qrCodeData, setQrCodeData] = useState<string | null>(null);
  const [savedMemberRecordId, setSavedMemberRecordId] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState<string>("AUTO");
  const [form, setForm] = useState<OfflineCardFormState>(createInitialForm);
  const previewRef = useRef<HTMLDivElement>(null);

  const fullAddress = useMemo(
    () => [form.address, form.city, form.state].filter(Boolean).join(", ") || "-",
    [form.address, form.city, form.state],
  );
  const canSaveMember = Boolean(form.fullName.trim() && form.email.trim() && form.phone.trim() && form.position.trim());
  const canDownload = Boolean(form.fullName.trim() && form.memberId.trim() && form.email.trim());

  useEffect(() => {
    fetch("/api/site-settings?keys=admin_signature")
      .then((res) => res.json())
      .then((data) => { if (data.success) setAdminSignature(data.data?.admin_signature || ""); })
      .catch(() => {})
      .finally(() => setLoadingSignature(false));
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function buildQRCode() {
      if (!form.memberId.trim()) { setQrCodeData(null); return; }
      try {
        const QRCode = await import("qrcode");
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        const payload = buildOfflineCardQrPayload(form.memberId, form.fullName, cardNumber, origin);
        const dataUrl = await QRCode.toDataURL(payload, { errorCorrectionLevel: "H", width: 300, color: { dark: "#000000", light: "#FFFFFF" } });
        if (!cancelled) setQrCodeData(dataUrl);
      } catch {
        if (!cancelled) setQrCodeData(null);
      }
    }
    buildQRCode();
    return () => { cancelled = true; };
  }, [form.memberId, form.fullName, cardNumber]);

  const updateForm = (key: keyof OfflineCardFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onPhotoFileSelected = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please select a valid image file."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) { toast.error("Failed to read selected image."); return; }
      updateForm("photoUrl", result);
      toast.success("Photo selected.");
    };
    reader.onerror = () => toast.error("Failed to load selected image.");
    reader.readAsDataURL(file);
  };

  const handleSaveMember = async () => {
    if (!canSaveMember) { toast.error("Name, email, phone, and position are required."); return; }
    if (savedMemberRecordId) { toast.success("Member already saved in foundation records."); return; }
    setSavingMember(true);
    try {
      const createData = await persistOfflineMember(form);
      if (!createData.success) { toast.error(createData.error || "Failed to save member."); return; }
      const memberRecordId = createData.data?.memberRecordId as string;
      const publicMemberId = createData.data?.memberId as string;
      setSavedMemberRecordId(memberRecordId || null);
      if (publicMemberId) setForm((prev) => ({ ...prev, memberId: publicMemberId }));
      if (memberRecordId) {
        const cardData = await issueOfflineMemberCard(memberRecordId, form.joinDate, form.expiryDate);
        if (cardData.success) {
          if (cardData.data?.cardNumber) setCardNumber(cardData.data.cardNumber);
          if (cardData.data?.expiryDate) setForm((prev) => ({ ...prev, expiryDate: String(cardData.data.expiryDate).slice(0, 10) }));
        }
      }
      toast.success("Member saved and Member ID generated automatically.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save member.");
    } finally { setSavingMember(false); }
  };

  const handleDownloadPDF = async () => {
    if (!previewRef.current || !canDownload) { toast.error("Save member first to generate Member ID."); return; }
    setDownloading(true);
    try {
      const safeName = (form.fullName || "offline-member").trim().replace(/\s+/g, "_");
      await exportCardElementToPdf(previewRef.current, `${safeName}_ID_Card.pdf`, 120);
      toast.success("ID card PDF downloaded.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to download ID card PDF.");
    } finally { setDownloading(false); }
  };

  return {
    form, setForm, updateForm, fullAddress, adminSignature, loadingSignature,
    savingMember, downloading, qrCodeData, savedMemberRecordId, cardNumber,
    canSaveMember, canDownload, previewRef, onPhotoFileSelected, handleSaveMember, handleDownloadPDF,
  };
}
