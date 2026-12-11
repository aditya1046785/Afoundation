import type { Dispatch, SetStateAction } from "react";
import Image from "@/components/ui/site-image";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { Input } from "@/components/ui/input";
import type { EditableEvent } from "@/logic/signup-event-client";

const DATE_TIME_FIELDS = [
  ["date", "Start date", "date"],
  ["time", "Start time", "time"],
  ["endDate", "End date", "date"],
  ["endTime", "End time", "time"],
] as const;

/** Left column: title, description, IST dates/times, minimum donation, and venue. */
export function EventEditorDetailsColumn({
  form, setForm,
}: {
  form: EditableEvent;
  setForm: Dispatch<SetStateAction<EditableEvent>>;
}) {
  return (
    <div className="space-y-5">
      <label className="block font-medium">
        Event title *
        <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required minLength={3} maxLength={200} className="mt-2 bg-white" />
      </label>
      <label className="block font-medium">
        Description *
        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required minLength={10} maxLength={20000} rows={8} className="mt-2 w-full rounded-xl border bg-white p-3" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {DATE_TIME_FIELDS.map(([key, label, type]) => (
          <label key={key} className="block text-sm font-medium">
            {label} *
            <Input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required className="mt-2 bg-white" />
          </label>
        ))}
      </div>
      <label className="block font-medium">
        Minimum donation (₹) *
        <Input type="number" min={1} max={10000000} step="0.01" value={form.minimumDonation} onChange={(e) => setForm({ ...form, minimumDonation: Number(e.target.value) })} required className="mt-2 bg-white" />
        <span className="mt-2 block text-xs text-slate-600">Joining is free. Donations must meet this minimum.</span>
      </label>
      <label className="block font-medium">
        Venue (optional)
        <Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="mt-2 bg-white" />
      </label>
    </div>
  );
}

/** Right column: live invitation preview, cover image upload, slug, and publish toggle. */
export function EventEditorMediaColumn({
  form, setForm, busy, onError,
}: {
  form: EditableEvent;
  setForm: Dispatch<SetStateAction<EditableEvent>>;
  busy: boolean;
  onError: (message: string) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl bg-[#18243c] text-white">
        {form.image ? (
          <Image width={800} height={450} sizes="(min-width: 1024px) 400px, 100vw" src={form.image} alt="Event cover preview" className="h-52 w-full object-cover" />
        ) : (
          <div className="flex h-52 items-center justify-center text-slate-300">Your event cover</div>
        )}
        <div className="p-5">
          <span className="text-xs uppercase tracking-widest text-orange-200">You’re invited</span>
          <h2 className="mt-2 text-2xl font-semibold">{form.title || "A moment to make a difference"}</h2>
          <p className="mt-3 text-sm text-slate-300">Join now · Donate ₹{form.minimumDonation || 0} or more</p>
        </div>
      </div>
      <label className="block text-sm font-medium">
        Cover image URL *
        <Input type="url" required value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="mt-2 bg-white" />
      </label>
      <CloudinaryUploadButton
        buttonText="Upload event image"
        onUploaded={(url) => setForm((current) => ({ ...current, image: url }))}
        onError={() => onError("Image upload failed. Please try again.")}
        disabled={busy}
      />
      <label className="block text-sm font-medium">
        URL slug (generated if empty)
        <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="mt-2 bg-white" />
      </label>
      <label className="flex items-start gap-3 rounded-xl border bg-white p-4">
        <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="mt-1" />
        <span>
          <strong>Publish event</strong>
          <span className="mt-1 block text-sm text-slate-600">
            Show in the website popup until the end time. Uncheck to keep as a draft or hide it.
          </span>
        </span>
      </label>
    </div>
  );
}
