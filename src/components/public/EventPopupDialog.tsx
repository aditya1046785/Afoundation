"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { PublicEvent } from "./EventPopup";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { buildEventDonateHref, saveQuickDonationPrefill } from "@/logic/signup-event-client";
import {
  EventPopupDetailsView,
  EventPopupJoinForm,
  EventPopupMediaPane,
  EventPopupSuccessView,
} from "./EventPopupViews";

export function EventPopupDialog({ events }: { events: PublicEvent[] }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(true);
  const [mode, setMode] = useState<"event" | "join" | "success">("event");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!open) { dialog.close(); return; }
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar) document.body.style.paddingRight = `${scrollbar}px`;
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    };
  }, [open]);

  const event = events[index];
  if (!event) return null;
  const donateHref = buildEventDonateHref(event.id);

  async function join(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch(`/api/events/${event.id}/registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      saveQuickDonationPrefill(data.get("name"), data.get("email"), data.get("phone"));
      setMode("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={() => setOpen(false)}
      onClick={(ev) => {
        if (ev.target !== ev.currentTarget) return;
        const box = ev.currentTarget.getBoundingClientRect();
        if (ev.clientX < box.left || ev.clientX > box.right || ev.clientY < box.top || ev.clientY > box.bottom) setOpen(false);
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-3xl border-0 bg-[#fffaf2] p-0 text-[#18243c] shadow-xl backdrop:bg-black/50"
    >
      <button type="button" onClick={() => setOpen(false)} aria-label="Close event invitation" className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 text-[#18243c] focus-visible:outline-2 focus-visible:outline-offset-2">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <EventPopupMediaPane image={event.image} title={event.title} />
        <div className="p-6 pt-8 sm:p-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#9a432c]">Nirashray • Community events</p>
          <h2 id={titleId} className="pr-5 text-3xl font-semibold leading-tight">
            {mode === "join" ? "Save your place" : mode === "success" ? "You’re on the list!" : event.title}
          </h2>
          <p id={descriptionId} className="mt-3 text-[#526078]">
            {mode === "event" ? "Come together. Be part of something meaningful." : event.title}
          </p>
          {mode === "event" && <EventPopupDetailsView event={event} onJoin={() => setMode("join")} />}
          {mode === "join" && <EventPopupJoinForm busy={busy} error={error} onSubmit={join} onBack={() => setMode("event")} />}
          {mode === "success" && <EventPopupSuccessView />}
          {mode !== "join" && (
            <Link href={donateHref} onClick={() => setOpen(false)} className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-[#ad5037]/30 bg-[#ffe7dc] px-4 py-3 font-semibold text-[#81351f]">
              <Heart className="h-4 w-4" />Donate ₹{event.minimumDonation.toLocaleString("en-IN")} or more
            </Link>
          )}
          {events.length > 1 && mode !== "join" && (
            <div className="mt-6 flex items-center justify-between border-t border-[#18243c]/10 pt-4 text-sm">
              <span>{index + 1} of {events.length} events</span>
              <button className="font-semibold underline" onClick={() => { setIndex((index + 1) % events.length); setMode("event"); setError(""); }}>
                Next event →
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
