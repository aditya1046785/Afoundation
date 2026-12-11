import dynamic from "next/dynamic";
import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { ArrowLeft, BarChart3, BookOpen, CheckCircle2, Clock, Eye, EyeOff, FileText, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { BlogFormData } from "@/logic/blog-editor";

const RichTextEditor = dynamic(() => import("@/components/dashboard/RichTextEditor"), {
  ssr: false,
  loading: () => (
    <div className="border border-brand-neutral-200 rounded-xl bg-white min-h-[560px] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-brand-neutral-400">
        <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <span className="text-sm">Loading editor…</span>
      </div>
    </div>
  ),
});

/** Sticky top bar shared by new and edit blog pages. */
export function BlogEditorTopBar({
  title, fallbackTitle, wordCount, readingTime, lastSaved, status, previewMode,
  onTogglePreview, onBack, actions,
}: {
  title?: string; fallbackTitle: string; wordCount: number; readingTime: number;
  lastSaved: Date | null; status?: string; previewMode: boolean;
  onTogglePreview: () => void; onBack: () => void; actions: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-30 bg-white border-b border-brand-neutral-200 shadow-sm">
      <div className="max-w-screen-2xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-brand-neutral-500 hover:text-brand-neutral-800 flex-shrink-0 -ml-1">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <div className="w-px h-5 bg-brand-neutral-200 flex-shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <span className="text-sm font-semibold text-brand-neutral-800 truncate">{title || fallbackTitle}</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-4 text-xs text-brand-neutral-400">
          <span className="flex items-center gap-1"><BarChart3 className="w-3 h-3" />{wordCount} words</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{readingTime} min read</span>
          {lastSaved && <span className="flex items-center gap-1 text-emerald-600"><CheckCircle2 className="w-3 h-3" /> Saved {lastSaved.toLocaleTimeString()}</span>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Badge className={`hidden sm:flex text-xs border ${status === "PUBLISHED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-orange-50 text-orange-700 border-orange-200"}`}>
            {status === "PUBLISHED" ? <><Globe className="w-3 h-3 mr-1" />Published</> : <><FileText className="w-3 h-3 mr-1" />Draft</>}
          </Badge>
          <Button variant="outline" size="sm" onClick={onTogglePreview} className="text-brand-neutral-600 border-brand-neutral-200 h-8 px-3 text-xs">
            {previewMode ? <><EyeOff className="w-3.5 h-3.5 mr-1" />Edit</> : <><Eye className="w-3.5 h-3.5 mr-1" />Preview</>}
          </Button>
          {actions}
        </div>
      </div>
    </div>
  );
}

/** Main blog writing column with title, excerpt, preview mode, and rich text editor. */
export function BlogMainEditorColumn({
  register, control, errors, previewMode, title, excerpt, content, excerptPlaceholder, editorPlaceholder,
}: {
  register: UseFormRegister<BlogFormData>; control: Control<BlogFormData>; errors: FieldErrors<BlogFormData>;
  previewMode: boolean; title?: string; excerpt?: string; content?: string;
  excerptPlaceholder: string; editorPlaceholder: string;
}) {
  return (
    <div className="flex-1 min-w-0 space-y-4">
      <div>
        <input {...register("title")} placeholder="Your Blog Post Title…" className="w-full text-3xl font-bold text-brand-neutral-900 placeholder:text-brand-neutral-300 bg-transparent border-none outline-none resize-none leading-tight font-serif py-2" style={{ fontFamily: "var(--font-playfair), Georgia, serif" }} />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
      </div>
      <div>
        <textarea {...register("excerpt")} placeholder={excerptPlaceholder} rows={2} className="w-full text-base text-brand-neutral-500 placeholder:text-brand-neutral-300 bg-transparent border-none outline-none resize-none leading-relaxed border-b border-dashed border-brand-neutral-200 pb-3" />
        {errors.excerpt && <p className="text-red-500 text-xs">{errors.excerpt.message}</p>}
      </div>
      {previewMode ? (
        <div className="border border-brand-neutral-200 rounded-xl bg-white px-8 py-6 min-h-[560px]">
          <div className="mb-6 pb-4 border-b border-brand-neutral-100">
            <h1 className="text-3xl font-bold text-brand-neutral-900 font-serif mb-2">{title || "Untitled Post"}</h1>
            {excerpt && <p className="text-brand-neutral-500 text-base italic">{excerpt}</p>}
          </div>
          {content ? (
            <div className="editor-prose prose-preview" dangerouslySetInnerHTML={{ __html: content }} />
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-brand-neutral-300"><FileText className="w-12 h-12 mb-3" /><p className="text-sm">Nothing to preview yet</p></div>
          )}
        </div>
      ) : (
        <div>
          <Controller name="content" control={control} render={({ field }) => <RichTextEditor value={field.value || ""} onChange={field.onChange} placeholder={editorPlaceholder} />} />
          {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content.message}</p>}
        </div>
      )}
    </div>
  );
}
