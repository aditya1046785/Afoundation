"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save, UploadCloud } from "lucide-react";
import {
  buildNewAlbumPayload,
  galleryUploadSchema,
  uploadGalleryPhotosSequence,
  type GalleryUploadFormData,
} from "@/logic/gallery-team-forms";
import { GalleryUploadFormCard, GalleryUploadPreview } from "@/components/dashboard/GalleryUploadSections";

export default function GalleryUploadPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [albums, setAlbums] = useState<{ id: string; title: string }[]>([]);
  const [loadingAlbums, setLoadingAlbums] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState("");

  const { register, handleSubmit, setValue, watch, control, formState: { errors } } = useForm<GalleryUploadFormData>({
    resolver: zodResolver(galleryUploadSchema),
    defaultValues: { mode: "select", albumId: "", newAlbumTitle: "", caption: "" },
  });

  const mode = watch("mode");
  const caption = watch("caption");

  useEffect(() => {
    if (!selectedFiles.length) { setPreviewUrl(""); return; }
    const url = URL.createObjectURL(selectedFiles[0]);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFiles]);

  useEffect(() => {
    fetch("/api/gallery/albums?admin=true")
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) return;
        setAlbums(data.data.map((a: { id: string; title: string }) => ({ id: a.id, title: a.title })));
        if (data.data.length > 0) setValue("albumId", data.data[0].id);
        else setValue("mode", "create");
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingAlbums(false));
  }, [setValue]);

  const onSubmit = async (data: GalleryUploadFormData) => {
    setSaving(true);
    try {
      if (!selectedFiles.length) { toast.error("Please choose at least one image."); return; }
      let finalAlbumId = data.albumId;
      if (data.mode === "create" && data.newAlbumTitle) {
        const albumRes = await fetch("/api/gallery/albums", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildNewAlbumPayload(data.newAlbumTitle)),
        });
        const albumData = await albumRes.json();
        if (!albumData.success) { toast.error(albumData.error || "Failed to create the new album."); return; }
        finalAlbumId = albumData.data.id;
      }
      if (!finalAlbumId) { toast.error("No valid album selected."); return; }
      await uploadGalleryPhotosSequence({
        files: selectedFiles,
        albumId: finalAlbumId,
        caption: data.caption,
        isNewAlbum: data.mode === "create",
      });
      toast.success(`${selectedFiles.length} image${selectedFiles.length > 1 ? "s" : ""} uploaded successfully! 🎉`);
      router.push("/admin/gallery");
    } catch {
      toast.error("An error occurred while uploading.");
    } finally { setSaving(false); }
  };

  const targetLabel = mode === "select"
    ? (albums.find((a) => a.id === watch("albumId"))?.title || "Unknown")
    : (watch("newAlbumTitle") || "New Category");

  return (
    <div className="min-h-screen bg-[#fcf9f4] relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] mix-blend-multiply" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-200 h-200 bg-blue-300/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/4 w-150 h-150 bg-amber-300/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="sticky top-0 z-30 bg-white/70 backdrop-blur-xl border-b border-blue-900/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Button variant="ghost" size="sm" onClick={() => router.push("/admin/gallery")} className="text-blue-800/60 hover:text-blue-900 hover:bg-blue-100/50 shrink-0 -ml-2 rounded-xl transition-colors">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
            </Button>
            <div className="w-px h-6 bg-blue-900/10 shrink-0" />
            <div className="flex items-center gap-2.5 min-w-0">
              <UploadCloud className="w-4 h-4 text-blue-600 shrink-0" strokeWidth={2} />
              <span className="text-[15px] font-bold text-brand-neutral-800 tracking-tight truncate font-serif">Upload Photo to Gallery</span>
            </div>
          </div>
          <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={saving} className="h-9 px-5 text-xs bg-blue-700 hover:bg-blue-800 text-white rounded-xl shadow-md shadow-blue-900/10 transition-all font-semibold tracking-wide">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <><Save className="w-3.5 h-3.5 mr-1.5" />Upload Photos</>}
          </Button>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-10 relative z-10 flex flex-col md:flex-row gap-10">
        <GalleryUploadFormCard
          control={control} register={register} errors={errors} mode={mode} albums={albums}
          loadingAlbums={loadingAlbums} selectedFilesCount={selectedFiles.length} saving={saving}
          onFilesChange={setSelectedFiles} onSubmit={handleSubmit(onSubmit)}
        />
        <GalleryUploadPreview previewUrl={previewUrl} caption={caption} targetLabel={targetLabel} />
      </div>
    </div>
  );
}
