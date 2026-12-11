"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSiteSettingsEditor } from "@/hooks/useSiteSettingsEditor";
import { CMSEditorHeader, CMSSettingsField } from "./CMSSectionHeaderAndField";

export function CMSContactEditor() {
  const { settings, loading, saving, handleChange, handleSave } = useSiteSettingsEditor("Contact page content saved!");

  if (loading) return <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />;

  return (
    <div className="space-y-6">
      <CMSEditorHeader title="Contact Page Content" subtitle="Edit contact information displayed on the website" saving={saving} onSave={handleSave} />
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Contact Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <CMSSettingsField label="Address" name="contact_address" value={settings.contact_address || ""} onChange={handleChange} multiline placeholder="Full postal address" />
          <div className="grid grid-cols-2 gap-4">
            <CMSSettingsField label="Phone Number" name="contact_phone" value={settings.contact_phone || ""} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
            <CMSSettingsField label="Email Address" name="contact_email" value={settings.contact_email || ""} onChange={handleChange} placeholder="info@nirashray.org" />
          </div>
          <CMSSettingsField label="Working Hours" name="contact_hours" value={settings.contact_hours || ""} onChange={handleChange} placeholder="Mon-Sat 10 AM - 6 PM" />
        </CardContent>
      </Card>
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Google Maps</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <CMSSettingsField label="Map Embed URL" name="contact_map_embed" value={settings.contact_map_embed || ""} onChange={handleChange} placeholder="https://www.google.com/maps/embed?pb=..." />
          <p className="text-xs text-slate-400">Paste the iframe src URL from Google Maps embed code</p>
        </CardContent>
      </Card>
    </div>
  );
}
