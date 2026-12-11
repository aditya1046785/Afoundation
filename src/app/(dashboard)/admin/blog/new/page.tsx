"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { blogPostSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Globe, Loader2, Save } from "lucide-react";
import { generateSlug } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { computeBlogTextStats, EMPTY_BLOG_FORM, type BlogFormData } from "@/logic/blog-editor";
import { BlogEditorTopBar, BlogMainEditorColumn } from "@/components/dashboard/BlogEditorSections";
import { BlogFeaturedImageCard, BlogPostDetailsCard, BlogPublishSettingsCard, BlogStatsCard } from "@/components/dashboard/BlogEditorSidebar";

export default function NewBlogPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const { register, handleSubmit, setValue, watch, control, formState: { errors } } = useForm<BlogFormData>({
    resolver: zodResolver(blogPostSchema) as any,
    defaultValues: EMPTY_BLOG_FORM,
  });

  const title = watch("title");
  const content = watch("content");
  const status = watch("status");
  const featuredImage = watch("featuredImage");
  const { wordCount, charCount, readingTime } = computeBlogTextStats(content);

  useEffect(() => {
    if (title) setValue("slug", generateSlug(title));
  }, [title, setValue]);

  const onSubmit = async (data: BlogFormData) => {
    setSaving(true);
    try {
      const res = await fetch("/api/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Blog post created successfully! 🎉");
        setLastSaved(new Date());
        router.push("/admin/blog");
      } else {
        toast.error(result.error || "Failed to save post.");
      }
    } finally { setSaving(false); }
  };

  const saveDraft = handleSubmit(async (data) => {
    setValue("status", "DRAFT");
    await onSubmit({ ...data, status: "DRAFT" });
  });
  const publish = handleSubmit(async (data) => { await onSubmit({ ...data, status: "PUBLISHED" }); });

  return (
    <div className="min-h-screen bg-brand-neutral-50">
      <BlogEditorTopBar
        title={title} fallbackTitle="New Blog Post" wordCount={wordCount} readingTime={readingTime}
        lastSaved={lastSaved} status={status} previewMode={previewMode}
        onTogglePreview={() => setPreviewMode((p) => !p)} onBack={() => router.push("/admin/blog")}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={saveDraft} disabled={saving} className="h-8 px-3 text-xs border-brand-neutral-200 text-brand-neutral-600">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Save className="w-3.5 h-3.5 mr-1" />Draft</>}
            </Button>
            <Button size="sm" onClick={publish} disabled={saving} className="h-8 px-4 text-xs bg-blue-700 hover:bg-blue-800 text-white">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <><Globe className="w-3.5 h-3.5 mr-1" />Publish</>}
            </Button>
          </>
        }
      />
      <div className="max-w-screen-2xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col xl:flex-row gap-6">
          <BlogMainEditorColumn
            register={register} control={control} errors={errors} previewMode={previewMode}
            title={title} excerpt={watch("excerpt")} content={content}
            excerptPlaceholder="Write a short excerpt or summary of your post (shown on the blog listing page)…"
            editorPlaceholder="Start writing your blog post here… Use the toolbar above to format text, add images, headings, and more."
          />
          <div className="w-full xl:w-80 flex-shrink-0 space-y-4">
            <BlogPublishSettingsCard
              control={control} register={register} errors={errors} slugPlaceholder="auto-generated"
              actionButtons={
                <>
                  <Button type="button" onClick={publish} disabled={saving} className="w-full bg-blue-700 hover:bg-blue-800 text-white h-9 text-sm">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Globe className="w-4 h-4 mr-2" />}Publish Post
                  </Button>
                  <Button type="button" onClick={saveDraft} disabled={saving} variant="outline" className="w-full h-9 text-sm text-brand-neutral-600">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}Save as Draft
                  </Button>
                </>
              }
            />
            <BlogPostDetailsCard control={control} register={register} />
            <BlogFeaturedImageCard featuredImage={featuredImage} saving={saving} register={register} setValue={setValue} />
            <BlogStatsCard wordCount={wordCount} readingTime={readingTime} charCount={charCount} />
          </div>
        </form>
      </div>
    </div>
  );
}
