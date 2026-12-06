"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowRight, CalendarDays, CheckCircle2, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";

interface PublicEvent {
  id: string;
  title: string;
  description: string;
  image: string | null;
  date: string;
  endDate: string;
  minimumDonation: number;
}
const dateLabel = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export function EventPopup() {
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"event" | "join" | "success">("event");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    // Deliberately no storage flag: a full website reload opens the popup again.
    async function load() {
      try {
        const all: PublicEvent[] = [];
        let page = 1;
        let pages = 1;
        do {
          const res = await fetch(
            `/api/events?active=true&pageSize=100&page=${page}`,
            { cache: "no-store", signal: controller.signal },
          );
          if (!res.ok) return;
          const result = await res.json();
          all.push(...result.data.events);
          pages = result.data.totalPages;
          page++;
        } while (page <= pages);
        setEvents(all);
        setOpen(all.length > 0);
      } catch {
        /* A failed announcement request must not block the website. */
      }
    }
    void load();
    return () => controller.abort();
  }, []);
  const event = events[index];
  if (!event) return null;
  const donateHref = `/donate?event=${encodeURIComponent(event.id)}`;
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
      try {
        sessionStorage.setItem(
          "nirashray-quick-donation",
          JSON.stringify({
            donorName: data.get("name"),
            donorEmail: data.get("email"),
            donorPhone: data.get("phone"),
          }),
        );
      } catch {
        /* Registration still succeeds when browser storage is disabled. */
      }
      setMode("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl border-0 bg-[#fffaf2] p-0 text-[#18243c] sm:max-w-3xl [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-white [&>button]:p-2 [&>button]:opacity-100">
        <div className="grid md:grid-cols-[0.9fr_1.1fr]">
          <div className="relative min-h-44 overflow-hidden bg-[#18243c] md:min-h-[500px]">
            {event.image && (
              <img
                src={event.image}
                alt={event.title}
                className="absolute inset-0 h-full w-full object-cover opacity-80"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#18243c] via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="rounded-full bg-[#ffe0d5] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#7d321d]">
                You’re invited
              </span>
              <p className="mt-4 hidden text-3xl font-semibold leading-tight md:block">
                A little time.
                <br />A lasting difference.
              </p>
            </div>
          </div>
          <div className="p-6 pt-8 sm:p-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#9a432c]">
              Nirashray • Community events
            </p>
            <DialogTitle className="pr-5 text-3xl font-semibold leading-tight">
              {mode === "join"
                ? "Save your place"
                : mode === "success"
                  ? "You’re on the list!"
                  : event.title}
            </DialogTitle>
            <DialogDescription className="mt-3 text-[#526078]">
              {mode === "event"
                ? "Come together. Be part of something meaningful."
                : event.title}
            </DialogDescription>
            {mode === "event" && (
              <>
                <div className="my-5 grid gap-3 rounded-2xl border border-[#18243c]/10 bg-white p-4 text-sm">
                  <div className="flex gap-3">
                    <CalendarDays className="h-5 w-5 shrink-0 text-[#a64730]" />
                    <div>
                      <p className="text-xs font-semibold uppercase text-[#667085]">
                        Starts
                      </p>
                      {dateLabel(event.date)}
                    </div>
                  </div>
                  <div className="pl-8">
                    <p className="text-xs font-semibold uppercase text-[#667085]">
                      Ends
                    </p>
                    {dateLabel(event.endDate)}
                    <p className="mt-1 text-xs text-[#667085]">
                      India Standard Time
                    </p>
                  </div>
                </div>
                <p className="max-h-36 overflow-y-auto whitespace-pre-line text-sm leading-6 text-[#526078]">
                  {event.description.replace(/<[^>]*>/g, " ")}
                </p>
                <button
                  onClick={() => setMode("join")}
                  className="mt-6 flex w-full items-center justify-between rounded-xl bg-[#18243c] px-5 py-3.5 font-semibold text-white hover:bg-[#293b60]"
                >
                  Join now <ArrowRight className="h-4 w-4" />
                </button>
                <p className="mt-2 text-center text-xs text-[#667085]">
                  Registration is free. Your support is optional.
                </p>
              </>
            )}
            {mode === "join" && (
              <form onSubmit={join} className="mt-5 space-y-4">
                <label className="block text-sm font-medium">
                  Full name *
                  <Input
                    className="mt-1 bg-white"
                    name="name"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={120}
                  />
                </label>
                <label className="block text-sm font-medium">
                  Mobile number
                  <Input
                    className="mt-1 bg-white"
                    name="phone"
                    type="tel"
                    autoComplete="tel-national"
                    inputMode="tel"
                    pattern="[6-9][0-9]{9}"
                    placeholder="10-digit Indian mobile number"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Email address
                  <Input
                    className="mt-1 bg-white"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                  />
                </label>
                <p className="text-xs text-[#526078]">
                  Provide at least one: mobile number or email.
                </p>
                {error && (
                  <p role="alert" className="text-sm text-red-700">
                    {error}
                  </p>
                )}
                <button
                  disabled={busy}
                  className="w-full rounded-xl bg-[#18243c] p-3 font-semibold text-white disabled:opacity-50"
                >
                  {busy ? "Saving…" : "Confirm registration"}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("event")}
                  className="w-full text-sm underline"
                >
                  Back to event
                </button>
              </form>
            )}
            {mode === "success" && (
              <div className="my-7">
                <CheckCircle2 className="mb-4 h-10 w-10 text-emerald-700" />
                <p className="leading-7">
                  Your registration is saved. We look forward to seeing you. You
                  can also support this event with a donation.
                </p>
              </div>
            )}
            {mode !== "join" && (
              <Link
                href={donateHref}
                onClick={() => setOpen(false)}
                className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-[#ad5037]/30 bg-[#ffe7dc] px-4 py-3 font-semibold text-[#81351f]"
              >
                <Heart className="h-4 w-4" />
                Donate ₹{event.minimumDonation.toLocaleString("en-IN")} or more
              </Link>
            )}
            {events.length > 1 && mode !== "join" && (
              <div className="mt-6 flex items-center justify-between border-t border-[#18243c]/10 pt-4 text-sm">
                <span>
                  {index + 1} of {events.length} events
                </span>
                <button
                  className="font-semibold underline"
                  onClick={() => {
                    setIndex((index + 1) % events.length);
                    setMode("event");
                    setError("");
                  }}
                >
                  Next event →
                </button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
