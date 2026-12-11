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

export function CMSHomeCausesTab({ register, isSaving, onSave }: Omit<HomeTabProps, "setValue">) {
  return (
    <TabsContent value="causes">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Our Causes (3 Cards)</CardTitle>
          <CMSSaveButton keys={CMS_HOME_KEYS.causes} isSaving={isSaving} onSave={onSave} label="Save Changes" />
        </CardHeader>
        <CardContent><div className="space-y-6">
          <div className="p-4 bg-slate-50 rounded-xl space-y-3">
            <p className="font-medium text-sm text-slate-700">Section Copy</p>
            <div><Label className="text-xs">Eyebrow Text</Label><Input {...register("causes_eyebrow")} placeholder="What We Do" /></div>
            <div><Label className="text-xs">Section Heading</Label><Input {...register("causes_heading")} placeholder="Our Canvas of Impact" /></div>
            <div><Label className="text-xs">Section Subtext</Label><Textarea {...register("causes_subtext")} rows={2} /></div>
            <div><Label className="text-xs">Card CTA Text</Label><Input {...register("causes_card_cta_text")} placeholder="Support This Cause" /></div>
          </div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 bg-slate-50 rounded-xl space-y-3">
              <p className="font-medium text-sm text-slate-700">Cause {i}</p>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Title</Label><Input {...register(`cause${i}_title`)} placeholder="Education for All" /></div>
                <div><Label className="text-xs">Icon (Lucide name)</Label><Input {...register(`cause${i}_icon`)} placeholder="GraduationCap" /></div>
              </div>
              <div><Label className="text-xs">Description</Label><Textarea {...register(`cause${i}_description`)} rows={2} /></div>
            </div>
          ))}
        </div></CardContent>
      </Card>
    </TabsContent>
  );
}

export function CMSHomeDonateCtaTab({ register, isSaving, onSave }: Omit<HomeTabProps, "setValue">) {
  return (
    <TabsContent value="donate-cta">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Donate CTA Section</CardTitle>
          <CMSSaveButton keys={CMS_HOME_KEYS.donateCta} isSaving={isSaving} onSave={onSave} label="Save Changes" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Eyebrow Text</Label><Input {...register("donate_cta_eyebrow")} placeholder="Join Our Mission" /></div>
          <div><Label>Heading</Label><Input {...register("donate_cta_heading")} placeholder="Make a Difference Today" /></div>
          <div><Label>Subtext</Label><Textarea {...register("donate_cta_subtext")} rows={2} /></div>
          <div><Label>Primary Button Text</Label><Input {...register("donate_cta_button_text")} placeholder="Donate Now" /></div>
          <div><Label>Trust Line</Label><Input {...register("donate_cta_trust_text")} placeholder="Tax benefits under 80G of Income Tax Act • Secure payment via Razorpay" /></div>
          <div><Label>Preset Donation Amounts (comma-separated)</Label><Input {...register("donate_amounts")} placeholder="500,1000,2000,5000,10000" /></div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}

export function CMSHomeTestimonialsTab({ register, setValue, isSaving, onSave }: HomeTabProps) {
  return (
    <TabsContent value="testimonials">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Testimonials (3 slots)</CardTitle>
          <CMSSaveButton keys={CMS_HOME_KEYS.testimonials} isSaving={isSaving} onSave={onSave} label="Save Changes" />
        </CardHeader>
        <CardContent><div className="space-y-6">
          <div className="p-4 bg-slate-50 rounded-xl space-y-3">
            <p className="font-medium text-sm text-slate-700">Section Copy</p>
            <div><Label className="text-xs">Eyebrow Text</Label><Input {...register("testimonials_eyebrow")} placeholder="Testimonials" /></div>
            <div><Label className="text-xs">Section Heading</Label><Input {...register("testimonials_heading")} placeholder="What People Say" /></div>
          </div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 bg-slate-50 rounded-xl space-y-3">
              <p className="font-medium text-sm text-slate-700">Testimonial {i}</p>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Name</Label><Input {...register(`testimonial${i}_name`)} placeholder="Full Name" /></div>
                <div><Label className="text-xs">Designation</Label><Input {...register(`testimonial${i}_designation`)} placeholder="Volunteer, Donor..." /></div>
              </div>
              <div><Label className="text-xs">Quote</Label><Textarea {...register(`testimonial${i}_quote`)} rows={2} /></div>
              <div>
                <Label className="text-xs">Photo URL (optional)</Label><Input {...register(`testimonial${i}_image`)} placeholder="/photos/person.jpg" />
                <CloudinaryUploadButton
                  buttonText={`Upload Testimonial ${i} Photo`} className="mt-2" disabled={isSaving}
                  onUploaded={(url) => { setValue(`testimonial${i}_image`, url, { shouldDirty: true }); toast.success(`Testimonial ${i} photo uploaded.`); }}
                  onError={() => toast.error(`Failed to upload testimonial ${i} photo.`)}
                />
              </div>
            </div>
          ))}
        </div></CardContent>
      </Card>
    </TabsContent>
  );
}

export function CMSHomeSectionsTab({ register, isSaving, onSave }: Omit<HomeTabProps, "setValue">) {
  const items = [
    { key: "team", label: "Team Section" },
    { key: "blog", label: "Blog Section" },
    { key: "gallery", label: "Gallery Section" },
  ];
  return (
    <TabsContent value="sections">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Section Headings</CardTitle>
          <CMSSaveButton keys={CMS_HOME_KEYS.sections} isSaving={isSaving} onSave={onSave} label="Save Changes" />
        </CardHeader>
        <CardContent><div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map(({ key, label }) => (
            <div key={key} className="p-4 bg-slate-50 rounded-xl space-y-3">
              <p className="font-medium text-sm text-slate-700">{label}</p>
              <div><Label className="text-xs">Heading</Label><Input {...register(`${key}_section_heading`)} /></div>
              <div><Label className="text-xs">Subtext</Label><Input {...register(`${key}_section_subtext`)} /></div>
            </div>
          ))}
        </div></CardContent>
      </Card>
    </TabsContent>
  );
}
