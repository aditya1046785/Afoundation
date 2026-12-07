"use client";
/* Event cover URLs are supplied by admins and previewed without image optimization. */
import Image from "@/components/ui/site-image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CloudinaryUploadButton } from "@/components/ui/cloudinary-upload-button";
import { Input } from "@/components/ui/input";
import { eventSchema } from "@/lib/validations";
import { generateSlug } from "@/lib/utils";

export interface EditableEvent {
  id?: string;
  title: string;
  slug: string;
  description: string;
  date: string;
  time: string;
  endDate: string;
  endTime: string;
  minimumDonation: number;
  venue: string;
  image: string;
  isPublished: boolean;
}
const empty: EditableEvent = {
  title: "",
  slug: "",
  description: "",
  date: "",
  time: "",
  endDate: "",
  endTime: "",
  minimumDonation: 100,
  venue: "",
  image: "",
  isPublished: false,
};
function localDate(value: string) {
  return value
    ? new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    : "";
}
function localTime(value: string) {
  return value
    ? new Date(value).toLocaleTimeString("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
}
export function EventEditor({ event }: { event?: EditableEvent }) {
  const router = useRouter();
  const [form, setForm] = useState<EditableEvent>(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (event)
      setForm({
        ...event,
        image: event.image || "",
        date: localDate(event.date),
        endDate: localDate(event.endDate),
        endTime: event.endTime || "",
        time: /^\d{2}:\d{2}$/.test(event.time)
          ? event.time
          : localTime(event.date),
      });
  }, [event]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = eventSchema.safeParse({
      ...form,
      slug: form.slug || generateSlug(form.title),
    });
    if (!parsed.success) {
      setError(
        parsed.error.issues
          .map((issue) => `${issue.path.join(" ")}: ${issue.message}`)
          .join(". "),
      );
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(
        event ? `/api/events/${event.id}` : "/api/events",
        {
          method: event ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
      );
      const result = await res.json();
      if (!result.success)
        throw new Error(result.error || "Could not save event");
      router.push("/admin/events");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save event");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={save}
      className="space-y-6 rounded-3xl border border-slate-200 bg-[#fffaf2] p-6 text-[#18243c] sm:p-8"
    >
      <div>
        <Link href="/admin/events" className="text-sm underline">
          ← All events
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">
          {event ? "Edit event" : "Create an event"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Publish an invitation your community can join. All dates and times are
          in IST.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <label className="block font-medium">
            Event title *
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              minLength={3}
              maxLength={200}
              className="mt-2 bg-white"
            />
          </label>
          <label className="block font-medium">
            Description *
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              required
              minLength={10}
              maxLength={20000}
              rows={8}
              className="mt-2 w-full rounded-xl border bg-white p-3"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["date", "Start date", "date"],
                ["time", "Start time", "time"],
                ["endDate", "End date", "date"],
                ["endTime", "End time", "time"],
              ] as const
            ).map(([key, label, type]) => (
              <label key={key} className="block text-sm font-medium">
                {label} *
                <Input
                  type={type}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  required
                  className="mt-2 bg-white"
                />
              </label>
            ))}
          </div>
          <label className="block font-medium">
            Minimum donation (₹) *
            <Input
              type="number"
              min={1}
              max={10000000}
              step="0.01"
              value={form.minimumDonation}
              onChange={(e) =>
                setForm({ ...form, minimumDonation: Number(e.target.value) })
              }
              required
              className="mt-2 bg-white"
            />
            <span className="mt-2 block text-xs text-slate-600">
              Joining is free. Donations must meet this minimum.
            </span>
          </label>
          <label className="block font-medium">
            Venue (optional)
            <Input
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="mt-2 bg-white"
            />
          </label>
        </div>
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl bg-[#18243c] text-white">
            {form.image ? (
              <>
                <Image width={800} height={450} sizes="(min-width: 1024px) 400px, 100vw"
                  src={form.image}
                  alt="Event cover preview"
                  className="h-52 w-full object-cover"
                />
              </>
            ) : (
              <div className="flex h-52 items-center justify-center text-slate-300">
                Your event cover
              </div>
            )}
            <div className="p-5">
              <span className="text-xs uppercase tracking-widest text-orange-200">
                You’re invited
              </span>
              <h2 className="mt-2 text-2xl font-semibold">
                {form.title || "A moment to make a difference"}
              </h2>
              <p className="mt-3 text-sm text-slate-300">
                Join now · Donate ₹{form.minimumDonation || 0} or more
              </p>
            </div>
          </div>
          <label className="block text-sm font-medium">
            Cover image URL *
            <Input
              type="url"
              required
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className="mt-2 bg-white"
            />
          </label>
          <CloudinaryUploadButton
            buttonText="Upload event image"
            onUploaded={(url) =>
              setForm((current) => ({ ...current, image: url }))
            }
            onError={() => setError("Image upload failed. Please try again.")}
            disabled={busy}
          />
          <label className="block text-sm font-medium">
            URL slug (generated if empty)
            <Input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="mt-2 bg-white"
            />
          </label>
          <label className="flex items-start gap-3 rounded-xl border bg-white p-4">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) =>
                setForm({ ...form, isPublished: e.target.checked })
              }
              className="mt-1"
            />
            <span>
              <strong>Publish event</strong>
              <span className="mt-1 block text-sm text-slate-600">
                Show in the website popup until the end time. Uncheck to keep as
                a draft or hide it.
              </span>
            </span>
          </label>
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className="rounded-xl bg-[#18243c] px-7 py-3 font-semibold text-white disabled:opacity-50"
      >
        {busy ? "Saving…" : "Save event"}
      </button>
    </form>
  );
}
