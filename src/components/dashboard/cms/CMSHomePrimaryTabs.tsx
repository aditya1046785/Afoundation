import type { UseFormRegister, UseFormSetValue } from "react-hook-form";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { CMS_HOME_KEYS } from "@/logic/cms-settings-client";
import { CMSSaveButton } from "./CMSGeneralSections";

interface HomeTabProps {
  register: UseFormRegister<Record<string, string>>;
  setValue: UseFormSetValue<Record<string, string>>;
  isSaving: boolean;
  onSave: (keys: readonly string[]) => void;
}

export function CMSHomeHeroTab({ register, setValue, isSaving, onSave }: HomeTabProps) {
  return (
    <TabsContent value="hero">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Hero Section</CardTitle>
          <CMSSaveButton keys={CMS_HOME_KEYS.hero} isSaving={isSaving} onSave={onSave} label="Save Changes" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div><Label>Eyebrow Text</Label><Input {...register("hero_badge_text")} placeholder="The Art of Giving" /></div>
            <div><Label>Heading *</Label><Input {...register("hero_heading")} placeholder="Nirashray Foundation" /></div>
            <div><Label>Subheading</Label><Textarea {...register("hero_subheading")} rows={2} /></div>
            <div><Label>Description Suffix</Label><Textarea {...register("hero_description_suffix")} rows={2} placeholder="Every life we touch adds a new, beautiful color to the canvas of humanity." /></div>
            <div>
              <Label>Background Image URL</Label><Input {...register("hero_image")} placeholder="/hero-bg.jpg or Cloudinary URL" />
              <CloudinaryUploadButton
                buttonText="Upload Hero Image" className="mt-2" disabled={isSaving}
                onUploaded={(url) => { setValue("hero_image", url, { shouldDirty: true }); toast.success("Hero image uploaded."); }}
                onError={() => toast.error("Failed to upload hero image.")}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CTA Button 1 Text</Label><Input {...register("hero_cta1_text")} placeholder="Donate Now" /></div>
              <div><Label>CTA Button 1 Link</Label><Input {...register("hero_cta1_link")} placeholder="/donate" /></div>
              <div><Label>CTA Button 2 Text</Label><Input {...register("hero_cta2_text")} placeholder="Join Us" /></div>
              <div><Label>CTA Button 2 Link</Label><Input {...register("hero_cta2_link")} placeholder="/register" /></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}

export function CMSHomeStatsTab({ register, isSaving, onSave }: Omit<HomeTabProps, "setValue">) {
  return (
    <TabsContent value="stats">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Impact Statistics</CardTitle>
          <CMSSaveButton keys={CMS_HOME_KEYS.stats} isSaving={isSaving} onSave={onSave} label="Save Changes" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-xl space-y-3">
                <p className="font-medium text-sm text-slate-700">Stat {i}</p>
                <div><Label className="text-xs">Number (e.g. 500+)</Label><Input {...register(`impact_stat${i}_number`)} placeholder="500+" /></div>
                <div><Label className="text-xs">Label</Label><Input {...register(`impact_stat${i}_label`)} placeholder="Lives Impacted" /></div>
                <div><Label className="text-xs">Icon (Lucide name)</Label><Input {...register(`impact_stat${i}_icon`)} placeholder="Heart, Users, Calendar..." /></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}

export function CMSHomeAboutTab({ register, setValue, isSaving, onSave }: HomeTabProps) {
  return (
    <TabsContent value="about">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">About Brief Section</CardTitle>
          <CMSSaveButton keys={CMS_HOME_KEYS.about} isSaving={isSaving} onSave={onSave} label="Save Changes" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Eyebrow Text</Label><Input {...register("about_brief_eyebrow")} placeholder="Our Story" /></div>
          <div><Label>Section Heading</Label><Input {...register("about_brief_heading")} placeholder="Who We Are" /></div>
          <div><Label>Content Text</Label><Textarea {...register("about_brief_text")} rows={5} placeholder="Write about your organization..." /></div>
          <div>
            <Label>Section Image URL</Label><Input {...register("about_brief_image")} placeholder="/about-brief.jpg or Cloudinary URL" />
            <CloudinaryUploadButton
              buttonText="Upload About Image" className="mt-2" disabled={isSaving}
              onUploaded={(url) => { setValue("about_brief_image", url, { shouldDirty: true }); toast.success("About image uploaded."); }}
              onError={() => toast.error("Failed to upload about image.")}
            />
          </div>
          <div>
            <Label>Highlights (one per line)</Label>
            <Textarea {...register("about_brief_highlights")} rows={4} placeholder={`Registered NGO under Societies Registration Act\n80G Tax Exemption Certificate\nFully transparent fund utilization\nActive across multiple communities`} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><Label>CTA Button Text</Label><Input {...register("about_brief_cta_text")} placeholder="Learn More About Us" /></div>
            <div><Label>CTA Link</Label><Input {...register("about_brief_cta_link")} placeholder="/about" /></div>
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
