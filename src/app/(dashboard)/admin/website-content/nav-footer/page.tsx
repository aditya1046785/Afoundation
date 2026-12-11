"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, Plus, Trash2 } from "lucide-react";
import { useSiteSettingsEditor } from "@/hooks/useSiteSettingsEditor";
import {
    addNavLink,
    parseNavLinks,
    removeNavLink,
    updateNavLink,
    type NavLink,
} from "@/logic/cms-settings-client";

function LinksEditor({
    title,
    links,
    onAdd,
    onRemove,
    onUpdate,
}: {
    title: string;
    links: NavLink[];
    onAdd: () => void;
    onRemove: (idx: number) => void;
    onUpdate: (idx: number, field: "label" | "url", value: string) => void;
}) {
    return (
        <Card className="border-0 shadow-sm">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{title}</CardTitle>
                    <Button size="sm" variant="outline" onClick={onAdd}>
                        <Plus className="w-3 h-3 mr-1" /> Add Link
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {links.length === 0 && <p className="text-sm text-brand-neutral-400">No links added yet.</p>}
                {links.map((link, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <Input
                            value={link.label}
                            onChange={(e) => onUpdate(i, "label", e.target.value)}
                            placeholder="Label"
                            className="flex-1"
                        />
                        <Input
                            value={link.url}
                            onChange={(e) => onUpdate(i, "url", e.target.value)}
                            placeholder="/path or URL"
                            className="flex-1"
                        />
                        <Button variant="ghost" size="sm" onClick={() => onRemove(i)} className="text-red-500 shrink-0">
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

export default function CMSNavFooterPage() {
    const { settings, loading, saving, handleChange, handleSave } = useSiteSettingsEditor(
        "Navigation & Footer saved!",
    );

    const setLinks = (key: string, links: NavLink[]) => handleChange(key, JSON.stringify(links));

    if (loading) return <div className="h-64 bg-brand-neutral-100 rounded-2xl animate-pulse" />;

    const renderLinksCard = (title: string, settingsKey: string) => {
        const links = parseNavLinks(settings[settingsKey]);
        return (
            <LinksEditor
                title={title}
                links={links}
                onAdd={() => setLinks(settingsKey, addNavLink(links))}
                onRemove={(idx) => setLinks(settingsKey, removeNavLink(links, idx))}
                onUpdate={(idx, field, value) => setLinks(settingsKey, updateNavLink(links, idx, field, value))}
            />
        );
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-serif text-2xl font-bold text-brand-neutral-900">Navigation & Footer</h1>
                    <p className="text-brand-neutral-500 text-sm mt-1">Manage navigation links and footer content</p>
                </div>
                <Button onClick={handleSave} disabled={saving} className="bg-blue-800 hover:bg-blue-900 text-white">
                    {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save All</>}
                </Button>
            </div>

            <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base">Navbar</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label className="text-sm">CTA Button Text</Label>
                            <Input value={settings.navbar_cta_text || ""} onChange={(e) => handleChange("navbar_cta_text", e.target.value)} />
                        </div>
                        <div>
                            <Label className="text-sm">CTA Button Link</Label>
                            <Input value={settings.navbar_cta_link || ""} onChange={(e) => handleChange("navbar_cta_link", e.target.value)} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {renderLinksCard("Navigation Links", "navbar_links")}

            <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base">Footer Content</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label className="text-sm">About Text</Label>
                        <Textarea value={settings.footer_about || ""} onChange={(e) => handleChange("footer_about", e.target.value)} rows={3} />
                    </div>
                    <div>
                        <Label className="text-sm">Copyright Text</Label>
                        <Input value={settings.footer_copyright || ""} onChange={(e) => handleChange("footer_copyright", e.target.value)} />
                    </div>
                </CardContent>
            </Card>

            {renderLinksCard("Footer Quick Links", "footer_quick_links")}
            {renderLinksCard("Footer Support Links", "footer_support_links")}
        </div>
    );
}
