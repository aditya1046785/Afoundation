import Image from "@/components/ui/site-image";
import { Controller, type Control, type FieldErrors, type UseFormRegister, type UseFormSetValue } from "react-hook-form";
import { FolderOpen, Globe, Image as ImageIcon, Tag } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { BLOG_CATEGORIES, type BlogFormData } from "@/logic/blog-editor";

export function BlogPublishSettingsCard({
  control, register, errors, slugPlaceholder, actionButtons,
}: {
  control: Control<BlogFormData>; register: UseFormRegister<BlogFormData>;
  errors: FieldErrors<BlogFormData>; slugPlaceholder?: string; actionButtons: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-brand-neutral-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-brand-neutral-100 bg-brand-neutral-50">
        <h3 className="text-sm font-semibold text-brand-neutral-700 flex items-center gap-2"><Globe className="w-4 h-4 text-blue-600" /> Publish Settings</h3>
      </div>
      <div className="p-4 space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-brand-neutral-500 uppercase tracking-wide">Status</Label>
          <Controller name="status" control={control} render={({ field }) => (
            <Select value={field.value} onValueChange={(v) => field.onChange(v as "DRAFT" | "PUBLISHED" | "ARCHIVED")}>
              <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="DRAFT"><span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-400 flex-shrink-0" />Draft</span></SelectItem>
                <SelectItem value="PUBLISHED"><span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />Published</span></SelectItem>
                <SelectItem value="ARCHIVED"><span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-brand-neutral-400 flex-shrink-0" />Archived</span></SelectItem>
              </SelectContent>
            </Select>
          )} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-brand-neutral-500 uppercase tracking-wide">URL Slug</Label>
          <div className="flex items-center gap-1">
            <span className="text-xs text-brand-neutral-400 flex-shrink-0">/blog/</span>
            <Input {...register("slug")} className="h-8 text-xs flex-1" placeholder={slugPlaceholder} />
          </div>
          {errors.slug && <p className="text-red-500 text-xs">{errors.slug.message}</p>}
        </div>
        <div className="space-y-2 pt-1">{actionButtons}</div>
      </div>
    </div>
  );
}

export function BlogPostDetailsCard({ control, register }: { control: Control<BlogFormData>; register: UseFormRegister<BlogFormData> }) {
  return (
    <div className="bg-white rounded-xl border border-brand-neutral-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-brand-neutral-100 bg-brand-neutral-50">
        <h3 className="text-sm font-semibold text-brand-neutral-700 flex items-center gap-2"><FolderOpen className="w-4 h-4 text-blue-600" /> Post Details</h3>
      </div>
      <div className="p-4 space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-brand-neutral-500 uppercase tracking-wide flex items-center gap-1"><FolderOpen className="w-3 h-3" /> Category</Label>
          <Controller name="category" control={control} render={({ field }) => (
            <Select value={field.value || ""} onValueChange={field.onChange}>
              <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select a category…" /></SelectTrigger>
              <SelectContent>{BLOG_CATEGORIES.map((cat) => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}</SelectContent>
            </Select>
          )} />
          <Input {...register("category")} className="h-8 text-sm" placeholder="or type a custom category" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-brand-neutral-500 uppercase tracking-wide flex items-center gap-1"><Tag className="w-3 h-3" /> Tags</Label>
          <Input {...register("tags")} className="h-8 text-sm" placeholder="e.g. health, children, rural" />
          <p className="text-xs text-brand-neutral-400">Separate tags with commas</p>
        </div>
      </div>
    </div>
  );
}

export function BlogFeaturedImageCard({
  featuredImage, saving, register, setValue,
}: {
  featuredImage?: string; saving: boolean; register: UseFormRegister<BlogFormData>; setValue: UseFormSetValue<BlogFormData>;
}) {
  return (
    <div className="bg-white rounded-xl border border-brand-neutral-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-brand-neutral-100 bg-brand-neutral-50">
        <h3 className="text-sm font-semibold text-brand-neutral-700 flex items-center gap-2"><ImageIcon className="w-4 h-4 text-blue-600" /> Featured Image</h3>
      </div>
      <div className="p-4 space-y-3">
        {featuredImage ? (
          <div className="relative rounded-lg overflow-hidden border border-brand-neutral-200">
            <Image width={800} height={400} sizes="(min-width: 1024px) 400px, 100vw" src={featuredImage} alt="Featured" className="w-full h-40 object-cover" />
            <button type="button" onClick={() => setValue("featuredImage", "")} className="absolute top-2 right-2 bg-white rounded-full w-6 h-6 flex items-center justify-center text-brand-neutral-500 hover:text-red-500 shadow border border-brand-neutral-200 text-xs">✕</button>
          </div>
        ) : (
          <div className="border-2 border-dashed border-brand-neutral-200 rounded-lg h-28 flex flex-col items-center justify-center text-brand-neutral-400 text-xs gap-1">
            <ImageIcon className="w-6 h-6" /><span>No image set</span>
          </div>
        )}
        <Input {...register("featuredImage")} className="h-8 text-xs" placeholder="Paste image URL…" />
        <CloudinaryUploadButton
          buttonText="Upload Featured Image"
          className="w-full"
          disabled={saving}
          onUploaded={(url) => { setValue("featuredImage", url, { shouldDirty: true }); toast.success("Featured image uploaded successfully."); }}
          onError={() => toast.error("Failed to upload featured image.")}
        />
      </div>
    </div>
  );
}

export function BlogStatsCard({ wordCount, readingTime, charCount }: { wordCount: number; readingTime: number; charCount: number }) {
  return (
    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
      <h3 className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-3">Post Statistics</h3>
      <div className="space-y-2">
        {[
          { label: "Words", value: wordCount },
          { label: "Read time", value: `~${readingTime} min` },
          { label: "Characters", value: charCount },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between items-center text-xs">
            <span className="text-blue-600">{label}</span>
            <span className="font-semibold text-blue-800">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
