"use client";

import { useState } from "react";
import Image from "@/components/ui/site-image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowUp, ArrowDown, Pencil, Trash2, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { partnerSchema, type Partner } from "@/lib/partners";

const emptyForm = { name: "", src: "", href: "" };

export function PartnersEditor({ initialPartners }: { initialPartners: Partner[] }) {
  const [partners, setPartners] = useState(initialPartners);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const router = useRouter();

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function addOrUpdate(event: React.FormEvent) {
    event.preventDefault();
    const parsed = partnerSchema.safeParse({ ...form, id: editingId || crypto.randomUUID() });
    if (!parsed.success) {
      toast.error(!form.src ? "Upload a company logo first." : parsed.error.issues[0].message);
      return;
    }
    if (!editingId && partners.length >= 100) {
      toast.error("You can add up to 100 partners.");
      return;
    }
    setPartners(editingId ? partners.map((partner) => partner.id === editingId ? parsed.data : partner) : [...partners, parsed.data]);
    setDirty(true);
    resetForm();
  }

  function move(index: number, direction: number) {
    const next = [...partners];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setPartners(next);
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/partners", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(partners),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "Unable to save partners.");
      setDirty(false);
      toast.success("Partners saved to the homepage.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save partners.");
    } finally {
      setSaving(false);
    }
  }

  const formPending = Boolean(editingId || form.name || form.src || form.href);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#023727]">Manually added companies</h1>
          <p className="mt-2 text-sm text-neutral-600">Add and manage companies directly. These appear alongside approved and paid partners.</p>
        </div>
        <Button onClick={save} disabled={saving || !dirty || formPending}>{saving ? "Saving…" : "Save changes"}</Button>
      </div>
      <p role="status" className="text-sm text-neutral-600">
        {formPending ? "Add or update this company, or cancel the form, before saving changes." : dirty ? "You have unsaved changes. Save to update the homepage." : "Your saved companies appear automatically. Short lists repeat to keep both rows full."}
      </p>
      <form onSubmit={addOrUpdate} className="rounded-2xl border border-[#e8e0d2] bg-white p-6 shadow-sm">
        <fieldset disabled={saving} className="space-y-5">
          <legend className="mb-4 font-serif text-xl font-semibold">{editingId ? "Edit company" : "Add a company"}</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="partner-name">Company name</Label>
              <Input id="partner-name" required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Company name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="partner-link">Company website</Label>
              <Input id="partner-link" type="url" required maxLength={2048} value={form.href} onChange={(event) => setForm({ ...form, href: event.target.value })} placeholder="https://example.com" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex h-24 w-44 items-center justify-center rounded-2xl border border-[#e8e0d2] bg-[#fbf8f2]">
              {form.src ? <Image src={form.src} alt={form.name || "Company logo preview"} width={120} height={56} className="h-14 w-30 object-contain" /> : <Handshake aria-hidden="true" className="text-neutral-400" size={32} />}
            </div>
            <div className="space-y-2">
              <CloudinaryUploadButton buttonText={form.src ? "Replace logo" : "Upload company logo"} disabled={saving} onUploaded={(src) => setForm((current) => ({ ...current, src }))} onError={() => toast.error("Logo upload failed. Please try again.")} />
              <p className="text-xs text-neutral-500">Use a clear logo with a transparent background for best results.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button type="submit">{editingId ? "Update company" : "Add to list"}</Button>
            {formPending && <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>}
          </div>
        </fieldset>
      </form>
      <div className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">Manual companies ({partners.length})</h2>
        {!partners.length && <p className="rounded-xl border border-dashed p-8 text-center text-sm text-neutral-500">No partners yet. Add your first company above.</p>}
        {partners.map((partner, index) => (
          <div key={partner.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-[#e8e0d2] bg-white p-4">
            <Image src={partner.src} alt={partner.name} width={100} height={48} className="h-12 w-25 object-contain" />
            <div className="min-w-0 flex-1 basis-40">
              <p className="font-semibold">{partner.name}</p>
              <a href={partner.href} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-neutral-500 underline">{partner.href}</a>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" disabled={saving || formPending || index === 0} onClick={() => move(index, -1)} aria-label={`Move ${partner.name} earlier`}><ArrowUp size={16} /></Button>
              <Button variant="ghost" size="icon" disabled={saving || formPending || index === partners.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${partner.name} later`}><ArrowDown size={16} /></Button>
              <Button variant="ghost" size="icon" disabled={saving || formPending} onClick={() => { setEditingId(partner.id); setForm({ name: partner.name, src: partner.src, href: partner.href }); document.getElementById("partner-name")?.focus(); }} aria-label={`Edit ${partner.name}`}><Pencil size={16} /></Button>
              <Button variant="ghost" size="icon" disabled={saving || formPending} onClick={() => { setPartners(partners.filter((item) => item.id !== partner.id)); setDirty(true); }} aria-label={`Remove ${partner.name}`}><Trash2 size={16} /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
