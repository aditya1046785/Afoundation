"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSiteSettingsEditor } from "@/hooks/useSiteSettingsEditor";
import { CMSEditorHeader, CMSSettingsField } from "./CMSSectionHeaderAndField";

export function CMSDonateEditor() {
  const { settings, loading, saving, handleChange, handleSave } = useSiteSettingsEditor("Donate page content saved!");

  if (loading) return <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />;

  return (
    <div className="space-y-6">
      <CMSEditorHeader title="Donate Page Content" subtitle="Edit the donation page messaging" saving={saving} onSave={handleSave} />
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Donation Page</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <CMSSettingsField label="Page Heading" name="donate_heading" value={settings.donate_heading || ""} onChange={handleChange} placeholder="Make a Difference Today" />
          <CMSSettingsField label="Page Description" name="donate_description" value={settings.donate_description || ""} onChange={handleChange} multiline placeholder="Your contribution can change lives..." />
          <CMSSettingsField label="Quick Amounts (comma separated)" name="donate_quick_amounts" value={settings.donate_quick_amounts || ""} onChange={handleChange} placeholder="500, 1000, 2000, 5000" />
          <CMSSettingsField label="UPI ID (for direct UPI)" name="donate_upi_id" value={settings.donate_upi_id || ""} onChange={handleChange} placeholder="nirashray@upi" />
          <CMSSettingsField label="Bank Account Name" name="donate_bank_name" value={settings.donate_bank_name || ""} onChange={handleChange} placeholder="Nirashray Foundation" />
          <CMSSettingsField label="Bank Account Number" name="donate_bank_account" value={settings.donate_bank_account || ""} onChange={handleChange} placeholder="XXXXXXXXXX" />
          <CMSSettingsField label="Bank IFSC Code" name="donate_bank_ifsc" value={settings.donate_bank_ifsc || ""} onChange={handleChange} placeholder="XXXX0XXXXXX" />
          <CMSSettingsField label="Bank Branch" name="donate_bank_branch" value={settings.donate_bank_branch || ""} onChange={handleChange} placeholder="Main Branch" />
        </CardContent>
      </Card>
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Impact Messaging</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <CMSSettingsField label="Impact Text" name="donate_impact_text" value={settings.donate_impact_text || ""} onChange={handleChange} multiline placeholder="What your donation achieves..." />
          <CMSSettingsField label="Thank You Message" name="donate_thank_you" value={settings.donate_thank_you || ""} onChange={handleChange} multiline placeholder="Thank you message shown after donation..." />
        </CardContent>
      </Card>
    </div>
  );
}
