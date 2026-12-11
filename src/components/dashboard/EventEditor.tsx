"use client";
/* Event cover URLs are supplied by admins and previewed without image optimization. */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  EMPTY_EDITABLE_EVENT,
  toEditableEventForm,
  validateEventForm,
  type EditableEvent,
} from "@/logic/signup-event-client";
import { EventEditorDetailsColumn, EventEditorMediaColumn } from "./EventEditorSections";

export type { EditableEvent };

export function EventEditor({ event }: { event?: EditableEvent }) {
  const router = useRouter();
  const [form, setForm] = useState<EditableEvent>(EMPTY_EDITABLE_EVENT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (event) setForm(toEditableEventForm(event));
  }, [event]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const validation = validateEventForm(form);
    if (!validation.success) {
      setError(validation.error);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(event ? `/api/events/${event.id}` : "/api/events", {
        method: event ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error || "Could not save event");
      router.push("/admin/events");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save event");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6 rounded-3xl border border-slate-200 bg-[#fffaf2] p-6 text-[#18243c] sm:p-8">
      <div>
        <Link href="/admin/events" className="text-sm underline">← All events</Link>
        <h1 className="mt-4 text-3xl font-semibold">{event ? "Edit event" : "Create an event"}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Publish an invitation your community can join. All dates and times are in IST.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <EventEditorDetailsColumn form={form} setForm={setForm} />
        <EventEditorMediaColumn form={form} setForm={setForm} busy={busy} onError={setError} />
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
      <button disabled={busy} className="rounded-xl bg-[#18243c] px-7 py-3 font-semibold text-white disabled:opacity-50">
        {busy ? "Saving…" : "Save event"}
      </button>
    </form>
  );
}
