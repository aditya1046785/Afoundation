import type { Dispatch, RefObject, SetStateAction } from "react";
import Image from "@/components/ui/site-image";
import { ArrowLeft, ImageIcon as ImageIconLine, Loader2, Save, Target, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CampaignFormData } from "@/logic/crowdfunding-form";

/** Sticky header bar for campaign create/edit pages. */
export function CampaignTopBar({
  title, buttonLabel, saving, onBack, onSave,
}: {
  title: string; buttonLabel: string; saving: boolean;
  onBack: () => void; onSave: (e: React.FormEvent) => void;
}) {
  return (
    <div className="sticky top-0 z-30 bg-white/70 backdrop-blur-xl border-b border-amber-900/10 shadow-sm">
      <div className="max-w-screen-xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-amber-800/60 hover:text-amber-900 hover:bg-amber-100/50 flex-shrink-0 -ml-2 rounded-xl transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
          </Button>
          <div className="w-px h-6 bg-amber-900/10 flex-shrink-0" />
          <div className="flex items-center gap-2.5 min-w-0">
            <Target className="w-4 h-4 text-amber-600 flex-shrink-0" strokeWidth={2} />
            <span className="text-[15px] font-bold text-brand-neutral-800 tracking-tight truncate font-serif">{title}</span>
          </div>
        </div>
        <Button size="sm" onClick={onSave} disabled={saving} className="h-9 px-5 text-xs bg-amber-700 hover:bg-amber-800 text-white rounded-xl shadow-md transition-all font-semibold tracking-wide">
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <><Save className="w-3.5 h-3.5 mr-1.5" />{buttonLabel}</>}
        </Button>
      </div>
    </div>
  );
}

/** Main left-hand campaign title and story fields. */
export function CampaignMainFields({
  formData, setFormData, titlePlaceholder, descriptionPlaceholder,
}: {
  formData: CampaignFormData;
  setFormData: Dispatch<SetStateAction<CampaignFormData>>;
  titlePlaceholder: string;
  descriptionPlaceholder: string;
}) {
  return (
    <div className="flex-1 space-y-8">
      <div className="group relative">
        <input
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder={titlePlaceholder}
          className="w-full text-4xl md:text-5xl font-bold text-brand-neutral-900 placeholder:text-brand-neutral-300 bg-transparent border-none outline-none resize-none leading-tight tracking-tight font-serif py-2 transition-all focus:placeholder:opacity-50"
        />
      </div>
      <div className="space-y-3">
        <Label className="text-sm font-bold text-brand-neutral-500 uppercase tracking-widest">Story & Details</Label>
        <Textarea
          required
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder={descriptionPlaceholder}
          className="min-h-[200px] text-base resize-y bg-white/80 backdrop-blur-md border border-amber-900/10 shadow-sm rounded-2xl focus:ring-amber-200 focus:border-amber-400 text-brand-neutral-700 p-5"
        />
      </div>
    </div>
  );
}

/** Funding goals, category, and optional visibility toggle card. */
export function CampaignFundingCard({
  formData, setFormData, raisedLabel, showVisibility = false, targetPlaceholder,
}: {
  formData: CampaignFormData;
  setFormData: Dispatch<SetStateAction<CampaignFormData>>;
  raisedLabel: string;
  showVisibility?: boolean;
  targetPlaceholder?: string;
}) {
  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-xl shadow-brand-neutral-200/40 p-6 relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-300 to-amber-500 opacity-80" />
      <h3 className="font-serif text-lg font-bold text-brand-neutral-800 flex items-center gap-2 mb-6">
        <Target className="w-5 h-5 text-amber-600" /> Funding Goals
      </h3>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest">Target Amount (₹)</Label>
          <Input required type="number" value={formData.target} min="1" onChange={(e) => setFormData({ ...formData, target: e.target.value })} className="bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200" placeholder={targetPlaceholder} />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest">{raisedLabel}</Label>
          <Input required type="number" value={formData.raised} min="0" onChange={(e) => setFormData({ ...formData, raised: e.target.value })} className="bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200" />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest">Category</Label>
          <Input required value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="bg-brand-neutral-50 border-brand-neutral-200 rounded-xl focus:ring-amber-200" placeholder="e.g. Healthcare, Education" />
        </div>
        {showVisibility && (
          <div className="space-y-2">
            <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest">Visibility on Site</Label>
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={() => setFormData({ ...formData, isActive: true })} className={`flex-1 rounded-xl text-xs font-bold transition-colors ${formData.isActive ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-brand-neutral-100 text-brand-neutral-500 hover:bg-brand-neutral-200"}`}>Active</Button>
              <Button type="button" size="sm" onClick={() => setFormData({ ...formData, isActive: false })} className={`flex-1 rounded-xl text-xs font-bold transition-colors ${!formData.isActive ? "bg-brand-neutral-700 text-white hover:bg-brand-neutral-800" : "bg-brand-neutral-100 text-brand-neutral-500 hover:bg-brand-neutral-200"}`}>Hidden</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Cover image upload and URL input card. */
export function CampaignCoverImageCard({
  image, uploading, fileInputRef, onUploadImage, onImageChange, imageRequired = false,
}: {
  image: string; uploading: boolean; fileInputRef: RefObject<HTMLInputElement | null>;
  onUploadImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onImageChange: (url: string) => void;
  imageRequired?: boolean;
}) {
  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-xl shadow-brand-neutral-200/40 p-6">
      <h3 className="font-serif text-lg font-bold text-brand-neutral-800 flex items-center gap-2 mb-6">
        <ImageIconLine className="w-5 h-5 text-amber-600" /> Cover Image
      </h3>
      <div className="space-y-4">
        {image ? (
          <div className="relative rounded-xl overflow-hidden border-2 border-brand-neutral-100 shadow-sm bg-brand-neutral-100 group">
            <Image width={800} height={400} sizes="(min-width: 1024px) 400px, 100vw" src={image} alt="Preview" className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-700" />
            <button type="button" onClick={() => onImageChange("")} className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px] uppercase font-bold backdrop-blur-sm">Remove</button>
          </div>
        ) : (
          <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-brand-neutral-200 hover:border-amber-400 bg-brand-neutral-50 hover:bg-amber-50 cursor-pointer rounded-xl h-32 flex flex-col items-center justify-center text-brand-neutral-400 hover:text-amber-600 transition-colors">
            {uploading ? <Loader2 className="w-6 h-6 animate-spin" strokeWidth={1.5} /> : (
              <><UploadCloud className="w-6 h-6 mb-2" strokeWidth={1.5} /><span className="text-[10px] uppercase font-bold text-center px-4">Click to upload from System</span></>
            )}
            <input type="file" ref={fileInputRef} onChange={onUploadImage} accept="image/*" className="hidden" />
          </div>
        )}
        <div className="text-center text-xs text-brand-neutral-400 font-medium my-2 uppercase">— OR —</div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-brand-neutral-400 uppercase tracking-widest">Image URL</Label>
          <Input required={imageRequired} value={image} onChange={(e) => onImageChange(e.target.value)} className="bg-brand-neutral-50 border-brand-neutral-200 rounded-xl text-sm" placeholder="Paste link here..." />
        </div>
      </div>
    </div>
  );
}
