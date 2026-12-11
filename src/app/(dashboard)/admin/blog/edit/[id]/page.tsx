"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { blogPostSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { computeBlogTextStats, EMPTY_BLOG_FORM, toBlogEditFormValues, type BlogFormData } from "@/logic/blog-editor";
import { BlogEditorTopBar, BlogMainEditorColumn } from "@/components/dashboard/BlogEditorSections";
import { BlogFeaturedImageCard, BlogPostDetailsCard, BlogPublishSettingsCard, BlogStatsCard } from "@/components/dashboard/BlogEditorSidebar";

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const postId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const { register, handleSubmit, setValue, watch, control, reset, formState: { errors } } = useForm<BlogFormData>({
    resolver: zodResolver(blogPostSchema) as any,
    defaultValues: EMPTY_BLOG_FORM,
  });

  const title = watch("title");
  const content = watch("content");
  const status = watch("status");
  const featuredImage = watch("featuredImage");
  const { wordCount, charCount, readingTime } = computeBlogTextStats(content);

  useEffect(() => {
    if (!postId) return;
    (async () => {
      const res = await fetch(`/api/blog/${postId}`);
      const data = await res.json();
      if (data.success) reset(toBlogEditFormValues(data.data));
      else { toast.error("Post not found"); router.push("/admin/blog"); }
      setLoading(false);
    })();
  }, [postId, reset, router]);

  const onSubmit = async (data: BlogFormData) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/blog/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.success) { toast.success("Post updated! ✅"); setLastSaved(new Date()); }
      else toast.error(result.error || "Failed to update post.");
    } finally { setSaving(false); }
  };

  const saveAndBack = handleSubmit(async (data) => {
    await onSubmit(data);
    router.push("/admin/blog");
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-neutral-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-brand-neutral-400">
          <div className="w-10 h-10 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <span className="text-sm">Loading post…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-neutral-50">
      <BlogEditorTopBar
        title={title} fallbackTitle="Editing Post" wordCount={wordCount} readingTime={readingTime}
        lastSaved={lastSaved} status={status} previewMode={previewMode}
        onTogglePreview={() => setPreviewMode((p) => !p)} onBack={() => router.push("/admin/blog")}
        actions={
          <>
            <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={saving} className="h-8 px-3 text-xs border-brand-neutral-200 bg-white border hover:bg-brand-neutral-50 text-brand-neutral-700">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Save className="w-3.5 h-3.5 mr-1" />Save</>}
            </Button>
            <Button size="sm" onClick={saveAndBack} disabled={saving} className="h-8 px-4 text-xs bg-blue-700 hover:bg-blue-800 text-white">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}Save & Done
            </Button>
          </>
        }
      />
      <div className="max-w-screen-2xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col xl:flex-row gap-6">
          <BlogMainEditorColumn
            register={register} control={control} errors={errors} previewMode={previewMode}
            title={title} excerpt={watch("excerpt")} content={content}
            excerptPlaceholder="Write a short excerpt or summary…"
            editorPlaceholder="Start writing your blog post here…"
          />
          <div className="w-full xl:w-80 flex-shrink-0 space-y-4">
            <BlogPublishSettingsCard
              control={control} register={register} errors={errors}
              actionButtons={
                <>
                  <Button type="button" onClick={handleSubmit(onSubmit)} disabled={saving} className="w-full bg-blue-700 hover:bg-blue-800 text-white h-9 text-sm">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}Save Changes
                  </Button>
                  <Button type="button" onClick={saveAndBack} disabled={saving} variant="outline" className="w-full h-9 text-sm text-brand-neutral-600">
                    Save & Back to List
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
