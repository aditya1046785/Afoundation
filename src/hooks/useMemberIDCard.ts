"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { exportCardElementToPdf } from "@/logic/id-card-export";

export interface MemberIDCardItem {
  id: string;
  cardNumber: string;
  expiryDate: string;
  qrCodeData: string | null;
}

export interface MemberIDCardProfile {
  id: string;
  memberId: string;
  membershipType: string;
  isApproved: boolean;
  joinDate: string;
  address: string | null;
  city: string | null;
  state: string | null;
  user: { name: string; email: string; image: string | null; phone: string | null };
  idCards: MemberIDCardItem[];
}

/** Load member profile/signature, issue self ID card, and export scaled preview to PDF. */
export function useMemberIDCard() {
  const [profile, setProfile] = useState<MemberIDCardProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [adminSignature, setAdminSignature] = useState("");
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      const [r1, r2] = await Promise.all([
        fetch("/api/members/me"),
        fetch("/api/site-settings?keys=admin_signature"),
      ]);
      const [d1, d2] = await Promise.all([r1.json(), r2.json()]);
      if (d1.success) setProfile(d1.data);
      if (d2.success) setAdminSignature(d2.data?.admin_signature || "");
      setLoading(false);
    }
    load();
  }, []);

  const generateIDCard = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/id-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!data.success) { toast.error(data.error || "Failed to generate."); return; }
      toast.success("ID Card generated!");
      const r2 = await fetch("/api/members/me");
      const d2 = await r2.json();
      if (d2.success) setProfile(d2.data);
    } catch {
      toast.error("An error occurred.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!profile || !previewRef.current) return;
    if (!profile.idCards?.[0]) return;
    setDownloading(true);
    try {
      const fileName = `${(profile.user.name || "member").replace(/\s+/g, "_")}_ID_Card.pdf`;
      await exportCardElementToPdf(previewRef.current, fileName, 150);
      toast.success("PDF downloaded!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to download PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return {
    profile,
    loading,
    generating,
    downloading,
    adminSignature,
    previewRef,
    generateIDCard,
    handleDownloadPDF,
  };
}
