"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Save, Globe, Mail, Shield } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { useSiteSettingsEditor } from "@/hooks/useSiteSettingsEditor";
import { CMSSettingsField } from "@/components/dashboard/cms/CMSSectionHeaderAndField";

export default function AdminSettingsPage() {
    const { settings, loading, saving, handleChange, handleSave } = useSiteSettingsEditor(
        "Settings saved successfully!",
        { useServerError: true, errorMessage: "Failed to save settings.", catchMessage: "An error occurred." },
    );

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-32 bg-brand-neutral-100 rounded-2xl animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-serif text-2xl font-bold text-brand-neutral-900">Site Settings</h1>
                    <p className="text-brand-neutral-500 text-sm mt-1">Configure global website settings</p>
                </div>
                <Button onClick={handleSave} disabled={saving} className="bg-blue-800 hover:bg-blue-900 text-white">
                    {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save All</>}
                </Button>
            </div>

            <Tabs defaultValue="general" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="general" className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> General</TabsTrigger>
                    <TabsTrigger value="contact" className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Contact</TabsTrigger>
                    <TabsTrigger value="social" className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Social</TabsTrigger>
                    <TabsTrigger value="seo" className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> SEO & Legal</TabsTrigger>
                </TabsList>

                <TabsContent value="general">
                    <Card className="border-0 shadow-sm">
                        <CardHeader><CardTitle className="text-base">Organization Info</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <CMSSettingsField label="Organization Name" name="org_name" value={settings.org_name || ""} onChange={handleChange} placeholder="Nirashray Foundation" />
                            <CMSSettingsField label="Tagline" name="org_tagline" value={settings.org_tagline || ""} onChange={handleChange} placeholder="Empowering communities..." />
                            <CMSSettingsField label="Registration Number" name="registration_number" value={settings.registration_number || ""} onChange={handleChange} placeholder="REG/2024/XXX" />
                            <div className="space-y-2">
                                <CMSSettingsField label="Logo URL" name="logo_url" value={settings.logo_url || ""} onChange={handleChange} placeholder="https://..." />
                                <CloudinaryUploadButton
                                    buttonText="Upload Logo"
                                    disabled={saving}
                                    onUploaded={(url) => { handleChange("logo_url", url); toast.success("Logo uploaded."); }}
                                    onError={() => toast.error("Failed to upload logo.")}
                                />
                            </div>
                            <div className="space-y-2">
                                <CMSSettingsField label="Favicon URL" name="favicon_url" value={settings.favicon_url || ""} onChange={handleChange} placeholder="https://..." />
                                <CloudinaryUploadButton
                                    buttonText="Upload Favicon"
                                    disabled={saving}
                                    onUploaded={(url) => { handleChange("favicon_url", url); toast.success("Favicon uploaded."); }}
                                    onError={() => toast.error("Failed to upload favicon.")}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="contact">
                    <Card className="border-0 shadow-sm">
                        <CardHeader><CardTitle className="text-base">Contact Information</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <CMSSettingsField label="Address" name="contact_address" value={settings.contact_address || ""} onChange={handleChange} multiline placeholder="Full address" />
                            <div className="grid grid-cols-2 gap-4">
                                <CMSSettingsField label="Phone" name="contact_phone" value={settings.contact_phone || ""} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
                                <CMSSettingsField label="Email" name="contact_email" value={settings.contact_email || ""} onChange={handleChange} placeholder="info@nirashray.org" />
                            </div>
                            <CMSSettingsField label="Working Hours" name="contact_hours" value={settings.contact_hours || ""} onChange={handleChange} placeholder="Mon-Sat 10 AM - 6 PM" />
                            <CMSSettingsField label="Google Maps Embed URL" name="contact_map_embed" value={settings.contact_map_embed || ""} onChange={handleChange} placeholder="https://www.google.com/maps/embed?..." />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="social">
                    <Card className="border-0 shadow-sm">
                        <CardHeader><CardTitle className="text-base">Social Media Links</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <CMSSettingsField label="Facebook URL" name="social_facebook" value={settings.social_facebook || ""} onChange={handleChange} placeholder="https://facebook.com/..." />
                            <CMSSettingsField label="Instagram URL" name="social_instagram" value={settings.social_instagram || ""} onChange={handleChange} placeholder="https://instagram.com/..." />
                            <CMSSettingsField label="Twitter/X URL" name="social_twitter" value={settings.social_twitter || ""} onChange={handleChange} placeholder="https://x.com/..." />
                            <CMSSettingsField label="YouTube URL" name="social_youtube" value={settings.social_youtube || ""} onChange={handleChange} placeholder="https://youtube.com/..." />
                            <CMSSettingsField label="LinkedIn URL" name="social_linkedin" value={settings.social_linkedin || ""} onChange={handleChange} placeholder="https://linkedin.com/..." />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="seo">
                    <Card className="border-0 shadow-sm">
                        <CardHeader><CardTitle className="text-base">SEO & Legal</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <CMSSettingsField label="Site Title (SEO)" name="seo_title" value={settings.seo_title || ""} onChange={handleChange} placeholder="Nirashray Foundation - NGO" />
                            <CMSSettingsField label="Site Description (SEO)" name="seo_description" value={settings.seo_description || ""} onChange={handleChange} multiline placeholder="Meta description for search engines" />
                            <div className="space-y-2">
                                <CMSSettingsField label="OG Image URL" name="seo_og_image" value={settings.seo_og_image || ""} onChange={handleChange} placeholder="https://..." />
                                <CloudinaryUploadButton
                                    buttonText="Upload OG Image"
                                    disabled={saving}
                                    onUploaded={(url) => { handleChange("seo_og_image", url); toast.success("OG image uploaded."); }}
                                    onError={() => toast.error("Failed to upload OG image.")}
                                />
                            </div>
                            <CMSSettingsField label="Footer Legal Text" name="footer_legal_text" value={settings.footer_legal_text || ""} onChange={handleChange} multiline placeholder="© 2024 Nirashray Foundation..." />
                            <CMSSettingsField label="Privacy Policy URL" name="privacy_policy_url" value={settings.privacy_policy_url || ""} onChange={handleChange} placeholder="/privacy" />
                            <CMSSettingsField label="Terms of Service URL" name="terms_url" value={settings.terms_url || ""} onChange={handleChange} placeholder="/terms" />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
