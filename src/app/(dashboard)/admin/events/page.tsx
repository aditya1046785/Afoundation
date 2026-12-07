"use client";
/* Event cover URLs are supplied by admins and previewed without image optimization. */
import Image from "@/components/ui/site-image";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
interface Event {
  id: string;
  title: string;
  image: string | null;
  date: string;
  endDate: string | null;
  minimumDonation: number;
  isPublished: boolean;
}
export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/events?admin=true&page=${page}${filter === "active" ? "&active=true" : ""}`,
        { cache: "no-store" },
      );
      const result = await res.json();
      if (!result.success)
        throw new Error(result.error || "Could not load events");
      setEvents(result.data.events);
      setPages(result.data.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load events");
    } finally {
      setLoading(false);
    }
  }, [page, filter]);
  useEffect(() => {
    void load();
  }, [load]);
  async function remove(id: string) {
    if (!confirm("Delete this event and its form registrations?")) return;
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (!result.success)
        throw new Error(result.error || "Could not delete event");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete event");
    }
  }
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#18243c] p-8 text-white">
        <div>
          <p className="text-xs uppercase tracking-widest text-orange-200">
            Bring people together
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Events</h1>
          <p className="mt-2 text-slate-300">
            Create invitations, collect registrations, and track support.
          </p>
        </div>
        <Link
          href="/admin/events/new"
          className="rounded-xl bg-[#ffe0d5] px-5 py-3 font-semibold text-[#7d321d]"
        >
          + Create event
        </Link>
      </div>
      <div className="flex gap-2">
        {["all", "active"].map((value) => (
          <button
            key={value}
            onClick={() => {
              setFilter(value);
              setPage(1);
            }}
            className={`rounded-full border px-5 py-2 ${filter === value ? "bg-[#18243c] text-white" : "bg-white"}`}
          >
            {value === "all" ? "All created events" : "Active & upcoming"}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-red-700">
          {error}{" "}
          <button onClick={load} className="underline">
            Retry
          </button>
        </p>
      )}
      {loading ? (
        <p role="status">Loading events…</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => {
            const status = !event.isPublished
              ? "Draft"
              : !event.endDate
                ? "Needs end time"
                : new Date(event.endDate) <= new Date()
                  ? "Ended"
                  : new Date(event.date) > new Date()
                    ? "Upcoming"
                    : "Live now";
            return (
              <article
                key={event.id}
                className="overflow-hidden rounded-2xl border bg-white shadow-sm"
              >
                <Link
                  href={`/admin/events/${event.id}`}
                  className="block focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <div className="relative h-44 bg-[#18243c]">
                    {event.image && (
                      <>
                        <Image fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                          src={event.image}
                          alt={event.title}
                          className="h-full w-full object-cover"
                        />
                      </>
                    )}
                    <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold">
                      {status}
                    </span>
                  </div>
                  <div className="p-5">
                    <h2 className="text-xl font-semibold text-[#18243c]">
                      {event.title}
                    </h2>
                    <p className="mt-3 text-sm text-slate-500">
                      {new Date(event.date).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}{" "}
                      IST
                    </p>
                    <p className="mt-2 text-sm">
                      Minimum donation ₹
                      {event.minimumDonation.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-5 font-semibold text-[#9a432c]">
                      View registrations & edit →
                    </p>
                  </div>
                </Link>
                <div className="border-t px-5 py-3">
                  <button
                    onClick={() => remove(event.id)}
                    className="text-sm text-red-700"
                  >
                    Delete event
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {!loading && !events.length && (
        <p className="rounded-2xl border border-dashed p-12 text-center text-slate-500">
          No events here yet. Create an event to invite your community.
        </p>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="disabled:opacity-30"
          >
            ← Previous
          </button>
          <span>
            {page} / {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
            className="disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
