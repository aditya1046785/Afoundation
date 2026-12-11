"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { useSiteSettingsEditor } from "@/hooks/useSiteSettingsEditor";
import { CMSEditorHeader, CMSSettingsField } from "./CMSSectionHeaderAndField";

export function CMSAboutEditor() {
  const { settings, loading, saving, handleChange, handleSave } = useSiteSettingsEditor("About page content saved!");

  if (loading) return <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />;

  return (
    <div className="space-y-6">
      <CMSEditorHeader title="About Page Content" subtitle="Edit the content shown on the About page" saving={saving} onSave={handleSave} />
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Page Header</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <CMSSettingsField label="Heading" name="about_page_heading" value={settings.about_page_heading || ""} onChange={handleChange} placeholder="About Nirashray Foundation" />
          <CMSSettingsField label="Subheading" name="about_page_subheading" value={settings.about_page_subheading || ""} onChange={handleChange} placeholder="Empowering communities..." />
        </CardContent>
      </Card>
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Our Story</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <CMSSettingsField label="Story Heading" name="about_story_heading" value={settings.about_story_heading || ""} onChange={handleChange} placeholder="How It All Began" />
          <CMSSettingsField label="Story Text" name="about_story_text" value={settings.about_story_text || ""} onChange={handleChange} multiline rows={4} placeholder="Tell your organization's story..." />
          <CMSSettingsField label="Story Image URL" name="about_story_image" value={settings.about_story_image || ""} onChange={handleChange} placeholder="https://..." />
          <CloudinaryUploadButton
            buttonText="Upload Story Image" disabled={saving}
            onUploaded={(url) => { handleChange("about_story_image", url); toast.success("Story image uploaded."); }}
            onError={() => toast.error("Failed to upload story image.")}
          />
        </CardContent>
      </Card>
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Mission, Vision &amp; Values</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <CMSSettingsField label="Mission" name="about_mission" value={settings.about_mission || ""} onChange={handleChange} multiline rows={4} placeholder="Our mission statement..." />
          <CMSSettingsField label="Vision" name="about_vision" value={settings.about_vision || ""} onChange={handleChange} multiline rows={4} placeholder="Our vision statement..." />
          <CMSSettingsField label="Values" name="about_values" value={settings.about_values || ""} onChange={handleChange} multiline rows={4} placeholder="Our core values..." />
        </CardContent>
      </Card>
    </div>
  );
}
