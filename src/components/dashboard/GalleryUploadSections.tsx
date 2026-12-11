import Image from "@/components/ui/site-image";
import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { CheckCircle2, FileText, FolderPlus, ImageIcon, Images } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { GalleryUploadFormData } from "@/logic/gallery-team-forms";

/** Left-hand gallery album selection/creation, file picker, and caption form card. */
export function GalleryUploadFormCard({
  control, register, errors, mode, albums, loadingAlbums, selectedFilesCount, saving, onFilesChange, onSubmit,
}: {
  control: Control<GalleryUploadFormData>;
  register: UseFormRegister<GalleryUploadFormData>;
  errors: FieldErrors<GalleryUploadFormData>;
  mode: "select" | "create";
  albums: { id: string; title: string }[];
  loadingAlbums: boolean;
  selectedFilesCount: number;
  saving: boolean;
  onFilesChange: (files: File[]) => void;
  onSubmit: (e?: React.BaseSyntheticEvent) => void;
}) {
  return (
    <div className="w-full md:w-120 shrink-0 space-y-6">
      <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-white shadow-xl shadow-brand-neutral-200/50 p-6 md:p-8">
        <h2 className="font-serif text-2xl font-bold text-brand-neutral-800 mb-6 flex items-center gap-2">
          <Images className="w-6 h-6 text-blue-600" /> Photo Details
        </h2>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-4 bg-brand-neutral-50/50 rounded-2xl p-5 border border-brand-neutral-100">
            <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
              <FolderPlus className="w-3.5 h-3.5" /> Choose Category (Album)
            </Label>
            <Controller name="mode" control={control} render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange} className="flex gap-4 mb-4">
                <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-xl border border-brand-neutral-200 flex-1 cursor-pointer">
                  <RadioGroupItem value="select" id="r-select" /><Label htmlFor="r-select" className="text-sm cursor-pointer font-medium">Existing</Label>
                </div>
                <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-xl border border-brand-neutral-200 flex-1 cursor-pointer">
                  <RadioGroupItem value="create" id="r-create" /><Label htmlFor="r-create" className="text-sm cursor-pointer font-medium">Create New</Label>
                </div>
              </RadioGroup>
            )} />
            {mode === "select" ? (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                <Controller name="albumId" control={control} render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={loadingAlbums}>
                    <SelectTrigger className="h-11 bg-white border-brand-neutral-200 shadow-sm rounded-xl">
                      <SelectValue placeholder={loadingAlbums ? "Loading categories..." : "Select a category"} />
                    </SelectTrigger>
                    <SelectContent>
                      {albums.length === 0 && <SelectItem value="none" disabled>No categories available</SelectItem>}
                      {albums.map((a) => <SelectItem key={a.id} value={a.id}>{a.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )} />
              </div>
            ) : (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                <Input {...register("newAlbumTitle")} placeholder="e.g. Education Drive 2024" className="h-11 bg-white border-brand-neutral-200 shadow-sm rounded-xl font-medium" />
                {errors.newAlbumTitle && <p className="text-red-500 text-xs font-semibold">{errors.newAlbumTitle.message}</p>}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3" /> Select One or More Images *
            </Label>
            <Input type="file" accept="image/*" multiple disabled={saving} className="h-11 bg-brand-neutral-50 border-brand-neutral-200 shadow-sm rounded-xl file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white file:font-semibold hover:file:bg-blue-700" onChange={(e) => onFilesChange(Array.from(e.target.files || []))} />
            <p className="text-xs text-brand-neutral-500">
              {selectedFilesCount > 0 ? `${selectedFilesCount} image${selectedFilesCount > 1 ? "s" : ""} selected` : "Choose multiple images at once for faster upload."}
            </p>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
              <FileText className="w-3 h-3" /> Heading / Caption
            </Label>
            <Textarea {...register("caption")} placeholder="Add a descriptive heading for this photo..." className="bg-brand-neutral-50 border-brand-neutral-200 shadow-sm rounded-xl min-h-25 resize-none" />
          </div>
        </form>
      </div>
    </div>
  );
}

/** Right-hand preview panel for the first selected gallery image. */
export function GalleryUploadPreview({
  previewUrl, caption, targetLabel,
}: {
  previewUrl: string;
  caption?: string;
  targetLabel: string;
}) {
  return (
    <div className="flex-1">
      <div className="bg-white/40 backdrop-blur-sm rounded-[2rem] border border-white p-6 shadow-inner h-full min-h-100 flex flex-col items-center justify-center text-center relative overflow-hidden group">
        {previewUrl ? (
          <div className="relative w-full h-full min-h-80 rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
            <Image fill sizes="(min-width: 1024px) 50vw, 100vw" src={previewUrl} alt="Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" onError={(e) => { e.currentTarget.srcset = ""; e.currentTarget.src = "/hero-bg.jpg"; }} />
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent p-6 text-left opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
              <h3 className="text-white font-serif text-xl font-bold line-clamp-2">{caption || "No caption added"}</h3>
              <p className="text-white/60 text-xs font-bold uppercase tracking-widest mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />Adding to: {targetLabel}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-brand-neutral-400">
            <div className="w-24 h-24 rounded-full bg-brand-neutral-100/80 border-2 border-dashed border-brand-neutral-200 flex items-center justify-center mb-2 shadow-inner">
              <ImageIcon className="w-10 h-10 text-brand-neutral-300" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-bold text-brand-neutral-700">Image Preview</h3>
              <p className="text-sm font-medium opacity-70 mt-1 max-w-xs mx-auto">Choose one or more images on the left to preview the first file here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
