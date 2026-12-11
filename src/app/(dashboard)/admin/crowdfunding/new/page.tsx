"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { uploadImageToCloudinary } from "@/lib/cloudinary-upload";
import { EMPTY_CAMPAIGN_FORM, type CampaignFormData } from "@/logic/crowdfunding-form";
import {
  CampaignCoverImageCard,
  CampaignFundingCard,
  CampaignMainFields,
  CampaignTopBar,
} from "@/components/dashboard/CampaignFormSections";

export default function NewCampaignPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<CampaignFormData>(EMPTY_CAMPAIGN_FORM);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      setFormData((prev) => ({ ...prev, image: secureUrl }));
      toast.success("Image uploaded!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload image.");
    } finally { setUploading(false); }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/crowdfunding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Campaign created successfully! 🎉");
        router.push("/admin/crowdfunding");
      } else {
        toast.error(result.error || "Failed to create campaign.");
      }
    } catch { toast.error("Something went wrong."); }
    finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-[#fcf9f4] relative overflow-hidden">
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-[800px] h-[800px] bg-amber-400/10 rounded-full blur-3xl pointer-events-none z-0" />
      <CampaignTopBar title="Crafting New Campaign" buttonLabel="Save Campaign" saving={saving} onBack={() => router.push("/admin/crowdfunding")} onSave={onSubmit} />
      <div className="max-w-screen-xl mx-auto px-6 py-10 relative z-10">
        <form onSubmit={onSubmit} className="flex flex-col lg:flex-row gap-10">
          <CampaignMainFields
            formData={formData} setFormData={setFormData}
            titlePlaceholder="Give this campaign a compelling title..."
            descriptionPlaceholder="Write a brief, touching description of why this campaign exists and its goals..."
          />
          <div className="w-full lg:w-[380px] flex-shrink-0 space-y-6">
            <CampaignFundingCard formData={formData} setFormData={setFormData} raisedLabel="Initial Raised (₹)" targetPlaceholder="e.g. 500000" />
            <CampaignCoverImageCard
              image={formData.image} uploading={uploading} fileInputRef={fileInputRef}
              onUploadImage={handleUploadImage} onImageChange={(url) => setFormData({ ...formData, image: url })} imageRequired
            />
          </div>
        </form>
      </div>
    </div>
  );
}
