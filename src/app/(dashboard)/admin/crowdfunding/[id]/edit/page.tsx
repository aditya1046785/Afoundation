"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { uploadImageToCloudinary } from "@/lib/cloudinary-upload";
import {
  EMPTY_CAMPAIGN_FORM,
  findCampaignById,
  toCampaignEditForm,
  type CampaignFormData,
} from "@/logic/crowdfunding-form";
import {
  CampaignCoverImageCard,
  CampaignFundingCard,
  CampaignMainFields,
  CampaignTopBar,
} from "@/components/dashboard/CampaignFormSections";

export default function EditCampaignPage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<CampaignFormData>(EMPTY_CAMPAIGN_FORM);

  useEffect(() => {
    if (!id) return;
    fetch("/api/crowdfunding")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          const found = findCampaignById<Parameters<typeof toCampaignEditForm>[0] & { id: string }>(data.data, id);
          if (found) setFormData(toCampaignEditForm(found));
          else { toast.error("Campaign not found."); router.push("/admin/crowdfunding"); }
        }
        setLoading(false);
      });
  }, [id, router]);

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
      const res = await fetch(`/api/crowdfunding/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (result.success) { toast.success("Campaign updated successfully!"); router.push("/admin/crowdfunding"); }
      else toast.error(result.error || "Failed to update campaign.");
    } catch { toast.error("Something went wrong."); }
    finally { setSaving(false); }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-amber-500" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#fcf9f4] relative overflow-hidden">
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-[800px] h-[800px] bg-amber-400/10 rounded-full blur-3xl pointer-events-none z-0" />
      <CampaignTopBar title={formData.title || "Edit Campaign"} buttonLabel="Save Changes" saving={saving} onBack={() => router.push("/admin/crowdfunding")} onSave={onSubmit} />
      <div className="max-w-screen-xl mx-auto px-6 py-10 relative z-10">
        <form onSubmit={onSubmit} className="flex flex-col lg:flex-row gap-10">
          <CampaignMainFields
            formData={formData} setFormData={setFormData}
            titlePlaceholder="Campaign title..."
            descriptionPlaceholder="Write a brief, touching description..."
          />
          <div className="w-full lg:w-[380px] flex-shrink-0 space-y-6">
            <CampaignFundingCard formData={formData} setFormData={setFormData} raisedLabel="Amount Raised (₹)" showVisibility />
            <CampaignCoverImageCard
              image={formData.image} uploading={uploading} fileInputRef={fileInputRef}
              onUploadImage={handleUploadImage} onImageChange={(url) => setFormData({ ...formData, image: url })}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
