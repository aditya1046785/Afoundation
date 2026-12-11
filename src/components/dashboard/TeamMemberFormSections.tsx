import Image from "@/components/ui/site-image";
import { Controller, type Control, type FieldErrors, type UseFormRegister, type UseFormSetValue } from "react-hook-form";
import { ImageIcon as ImageIconLine, Info, Link as LinkIcon, Users } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { TEAM_CATEGORIES } from "@/lib/constants";
import type { TeamFormData } from "@/logic/gallery-team-forms";

export function TeamBasicInfoCard({
  register, control, errors,
}: {
  register: UseFormRegister<TeamFormData>;
  control: Control<TeamFormData>;
  errors: FieldErrors<TeamFormData>;
}) {
  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-xl shadow-brand-neutral-200/40 p-8 relative overflow-hidden group hover:shadow-2xl hover:shadow-amber-900/10 transition-shadow duration-500">
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-300 to-amber-500 opacity-80" />
      <div className="mb-6">
        <h3 className="font-serif text-xl font-bold text-brand-neutral-800">Basic Information</h3>
        <p className="text-sm text-brand-neutral-500 font-medium">The primary details for this member.</p>
      </div>
      <div className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest">Full Name *</Label>
          <Input {...register("name")} className="h-12 text-lg bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200 focus:border-amber-400 font-serif font-bold placeholder:font-sans placeholder:font-normal placeholder:text-base text-brand-neutral-900" placeholder="e.g. Jane Doe" />
          {errors.name && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider">{errors.name.message}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest">Role / Designation *</Label>
            <Input {...register("role")} className="h-10 text-sm bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200 focus:border-amber-400" placeholder="e.g. Founder & President" />
            {errors.role && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider">{errors.role.message}</p>}
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest">Category</Label>
            <Controller name="category" control={control} render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="h-10 text-sm bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200 focus:border-amber-400"><SelectValue /></SelectTrigger>
                <SelectContent>{TEAM_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            )} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TeamBioCard({ register }: { register: UseFormRegister<TeamFormData> }) {
  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-xl shadow-brand-neutral-200/40 p-8 relative overflow-hidden group hover:shadow-2xl hover:shadow-amber-900/10 transition-shadow duration-500">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="font-serif text-xl font-bold text-brand-neutral-800 flex items-center gap-2"><Info className="w-5 h-5 text-amber-600" /> Biography</h3>
          <p className="text-sm text-brand-neutral-500 font-medium">A short description about this member.</p>
        </div>
      </div>
      <Textarea {...register("bio")} className="min-h-[160px] text-sm bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200 focus:border-amber-400 leading-relaxed resize-y" placeholder="Write a brief background about this team member..." />
    </div>
  );
}

export function TeamPortraitCard({
  photo, saving, register, setValue,
}: {
  photo?: string; saving: boolean; register: UseFormRegister<TeamFormData>; setValue: UseFormSetValue<TeamFormData>;
}) {
  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-xl shadow-brand-neutral-200/40 p-6 relative overflow-hidden group hover:shadow-2xl hover:shadow-amber-900/10 transition-shadow duration-500">
      <h3 className="font-serif text-lg font-bold text-brand-neutral-800 flex items-center gap-2 mb-6"><ImageIconLine className="w-5 h-5 text-amber-600" /> Member Portrait</h3>
      <div className="space-y-6"><div className="flex flex-col items-center">
        <div className="relative mb-4">
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-400 to-amber-200 rounded-full blur opacity-40 group-hover:opacity-60 transition-opacity duration-500" />
          <div className="w-32 h-32 rounded-full border-4 border-white shadow-xl shadow-amber-900/10 overflow-hidden bg-amber-50 relative">
            {photo ? <Image src={photo} alt="Preview" fill sizes="128px" className="object-cover" /> : (
              <div className="w-full h-full flex flex-col items-center justify-center text-amber-700/30 gap-1 bg-amber-50"><Users className="w-8 h-8" /></div>
            )}
          </div>
        </div>
        <div className="w-full space-y-2">
          <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest pl-1">Image URL</Label>
          <Input {...register("photo")} className="h-10 text-sm bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200 focus:border-amber-400 w-full" placeholder="https://..." />
          <CloudinaryUploadButton
            buttonText="Upload Portrait" className="w-full" disabled={saving}
            onUploaded={(url) => { setValue("photo", url, { shouldDirty: true }); toast.success("Portrait uploaded successfully."); }}
            onError={() => toast.error("Failed to upload portrait.")}
          />
        </div>
      </div></div>
    </div>
  );
}

export function TeamSocialAndOrderCards({ register }: { register: UseFormRegister<TeamFormData> }) {
  const socials = [
    ["linkedinUrl", "LinkedIn", "https://linkedin.com/in/..."],
    ["twitterUrl", "Twitter (X)", "https://twitter.com/..."],
    ["instagramUrl", "Instagram", "https://instagram.com/..."],
    ["facebookUrl", "Facebook", "https://facebook.com/..."],
  ] as const;

  return (
    <>
      <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-xl shadow-brand-neutral-200/40 p-6 relative overflow-hidden group hover:shadow-2xl hover:shadow-amber-900/10 transition-shadow duration-500">
        <h3 className="font-serif text-lg font-bold text-brand-neutral-800 flex items-center gap-2 mb-6"><LinkIcon className="w-5 h-5 text-amber-600" /> Social Links</h3>
        <div className="space-y-4">
          {socials.map(([key, label, placeholder]) => (
            <div key={key} className="space-y-2">
              <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest pl-1">{label}</Label>
              <Input {...register(key)} className="h-10 text-sm bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200 focus:border-amber-400" placeholder={placeholder} />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-xl shadow-brand-neutral-200/40 p-6 relative overflow-hidden group hover:shadow-2xl hover:shadow-amber-900/10 transition-shadow duration-500">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest pl-1">Display Order Target</Label>
          <div className="flex gap-2">
            <Input {...register("displayOrder", { valueAsNumber: true })} type="number" className="h-10 text-sm bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200 focus:border-amber-400 w-24 text-center font-bold" />
            <div className="flex-1 bg-amber-50 border border-amber-100 rounded-xl p-2.5 flex items-center justify-center">
              <p className="text-[10px] text-amber-700 uppercase font-bold tracking-widest text-center leading-tight">Lower numbers appear first</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
