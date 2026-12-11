import type { RefObject } from "react";
import Image from "@/components/ui/site-image";
import type { UseFormRegister, UseFormSetValue } from "react-hook-form";
import { FileText, Globe, Loader2, PenTool, Phone, Save, Share2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { CMS_GENERAL_KEYS } from "@/logic/cms-settings-client";

export function CMSSaveButton({ keys, isSaving, onSave, label = "Save" }: {
  keys: readonly string[]; isSaving: boolean; onSave: (keys: readonly string[]) => void; label?: string;
}) {
  return (
    <Button type="button" onClick={() => onSave(keys)} disabled={isSaving} className="bg-blue-800 hover:bg-blue-900 text-white">
      {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}{label}
    </Button>
  );
}

export function CMSGeneralOrgCard({ register, setValue, isSaving, onSave }: {
  register: UseFormRegister<Record<string, string>>; setValue: UseFormSetValue<Record<string, string>>;
  isSaving: boolean; onSave: (keys: readonly string[]) => void;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2"><Globe className="w-4 h-4 text-blue-700" /> Organization Info</CardTitle>
        <CMSSaveButton keys={CMS_GENERAL_KEYS.org} isSaving={isSaving} onSave={onSave} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Organization Name</Label><Input {...register("org_name")} /></div>
          <div><Label>Tagline</Label><Input {...register("org_tagline")} /></div>
          <div className="space-y-2">
            <Label>Logo URL</Label><Input {...register("org_logo")} />
            <CloudinaryUploadButton
              buttonText="Upload Logo" disabled={isSaving}
              onUploaded={(url) => { setValue("org_logo", url, { shouldDirty: true }); toast.success("Logo uploaded successfully."); }}
              onError={() => toast.error("Failed to upload logo.")}
            />
          </div>
          <div><Label>Registration Number</Label><Input {...register("registration_number")} /></div>
        </div>
        <div><Label>About (Short description)</Label><Textarea {...register("org_description")} rows={3} /></div>
      </CardContent>
    </Card>
  );
}

export function CMSGeneralSignatureCard({
  register, adminSignature, isSaving, isUploadingSignature, signatureInputRef, onSignatureUpload, onSave,
}: {
  register: UseFormRegister<Record<string, string>>; adminSignature: string; isSaving: boolean;
  isUploadingSignature: boolean; signatureInputRef: RefObject<HTMLInputElement | null>;
  onSignatureUpload: (e: React.ChangeEvent<HTMLInputElement>) => void; onSave: (keys: readonly string[]) => void;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2"><PenTool className="w-4 h-4 text-blue-700" /> Admin Signature</CardTitle>
        <CMSSaveButton keys={CMS_GENERAL_KEYS.signature} isSaving={isSaving} onSave={onSave} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4 items-end">
          <div className="space-y-2"><Label>Signature Image URL</Label><Input {...register("admin_signature")} placeholder="https://..." /></div>
          <div className="flex gap-2 flex-wrap">
            <input ref={signatureInputRef} type="file" accept="image/*" className="hidden" onChange={onSignatureUpload} />
            <Button type="button" variant="outline" onClick={() => signatureInputRef.current?.click()} disabled={isUploadingSignature || isSaving}>
              {isUploadingSignature ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}Upload Signature
            </Button>
          </div>
        </div>
        {adminSignature ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Preview</p>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="rounded-xl bg-white border border-slate-200 p-3 shadow-sm max-w-60">
                <Image width={240} height={96} sizes="240px" src={adminSignature} alt="Admin Signature Preview" className="max-h-24 w-auto object-contain" />
              </div>
              <p className="text-sm text-slate-500">This signature image will be stored in website settings and used later in the ID card.</p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">No signature uploaded yet.</div>
        )}
      </CardContent>
    </Card>
  );
}

export function CMSGeneralContactSocialLegalCards({ register, isSaving, onSave }: {
  register: UseFormRegister<Record<string, string>>; isSaving: boolean; onSave: (keys: readonly string[]) => void;
}) {
  return (
    <>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2"><Phone className="w-4 h-4 text-blue-700" /> Contact Information</CardTitle>
          <CMSSaveButton keys={CMS_GENERAL_KEYS.contact} isSaving={isSaving} onSave={onSave} />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><Label>Phone</Label><Input {...register("contact_phone")} /></div>
            <div><Label>Email</Label><Input {...register("contact_email")} /></div>
            <div><Label>City</Label><Input {...register("contact_city")} /></div>
            <div><Label>State</Label><Input {...register("contact_state")} /></div>
            <div><Label>Pincode</Label><Input {...register("contact_pincode")} /></div>
          </div>
          <div><Label>Full Address</Label><Textarea {...register("contact_address")} rows={2} /></div>
          <div><Label>Google Maps Embed URL (iframe src)</Label><Input {...register("contact_map_embed")} /></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2"><Share2 className="w-4 h-4 text-blue-700" /> Social Media Links</CardTitle>
          <CMSSaveButton keys={CMS_GENERAL_KEYS.social} isSaving={isSaving} onSave={onSave} />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {["facebook", "instagram", "twitter", "youtube", "linkedin"].map((platform) => (
              <div key={platform}><Label className="capitalize">{platform}</Label><Input {...register(`social_${platform}`)} placeholder={`https://${platform}.com/...`} /></div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2"><FileText className="w-4 h-4 text-blue-700" /> Legal &amp; Footer</CardTitle>
          <CMSSaveButton keys={CMS_GENERAL_KEYS.legal} isSaving={isSaving} onSave={onSave} />
        </CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Copyright Text</Label><Input {...register("footer_copyright")} /></div>
          <div><Label>Legal / Tax Exemption Text</Label><Textarea {...register("footer_legal_text")} rows={2} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Privacy Policy URL</Label><Input {...register("privacy_policy_url")} /></div>
            <div><Label>Terms &amp; Conditions URL</Label><Input {...register("terms_url")} /></div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
