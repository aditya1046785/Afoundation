"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { uploadImageToCloudinary } from "@/lib/cloudinary-upload";
import { saveSiteSettingsSection } from "@/logic/cms-settings-client";
import {
  CMSGeneralContactSocialLegalCards,
  CMSGeneralOrgCard,
  CMSGeneralSignatureCard,
} from "./CMSGeneralSections";

export function CMSGeneralEditor({ settings }: { settings: Record<string, string> }) {
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingSignature, setIsUploadingSignature] = useState(false);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const { register, getValues, setValue, watch } = useForm({ defaultValues: settings });
  const adminSignature = watch("admin_signature");

  const save = async (keys: readonly string[]) => {
    setIsSaving(true);
    try {
      return await saveSiteSettingsSection(keys, getValues());
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignatureUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploadingSignature(true);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      setValue("admin_signature", secureUrl, { shouldDirty: true });
      await save(["admin_signature"]);
    } catch (error) {
      console.error("Signature upload error:", error);
      toast.error("Failed to upload signature.");
    } finally {
      setIsUploadingSignature(false);
      if (signatureInputRef.current) signatureInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <CMSGeneralOrgCard register={register} setValue={setValue} isSaving={isSaving} onSave={save} />
      <CMSGeneralSignatureCard
        register={register}
        adminSignature={adminSignature}
        isSaving={isSaving}
        isUploadingSignature={isUploadingSignature}
        signatureInputRef={signatureInputRef}
        onSignatureUpload={handleSignatureUpload}
        onSave={save}
      />
      <CMSGeneralContactSocialLegalCards register={register} isSaving={isSaving} onSave={save} />
    </div>
  );
}
