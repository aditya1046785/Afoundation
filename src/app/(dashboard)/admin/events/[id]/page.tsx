"use client";
import { use, useEffect, useState } from "react";
import { EventEditor, EditableEvent } from "@/components/dashboard/EventEditor";
import { ListExportButton } from "@/components/dashboard/ListExportButton";
interface Participant {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  amount?: number;
  createdAt: string;
}
export default function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [event, setEvent] = useState<EditableEvent>();
  const [people, setPeople] = useState<{
    paid: Participant[];
    unpaid: Participant[];
  }>();
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const responses = await Promise.all([
          fetch(`/api/events/${id}`, { cache: "no-store" }),
          fetch(`/api/events/${id}/registrations`, { cache: "no-store" }),
        ]);
        const [eventResult, peopleResult] = await Promise.all(
          responses.map((r) => r.json()),
        );
        if (!eventResult.success || !peopleResult.success)
          throw new Error(eventResult.error || peopleResult.error);
        if (!cancelled) {
          setEvent(eventResult.data);
          setPeople(peopleResult.data);
        }
      } catch (err) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Could not load event");
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);
  if (error) return <p role="alert">{error}</p>;
  if (!event || !people)
    return <p role="status">Loading event and registrations…</p>;
  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-[#18243c] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{event.title}</h1>
          <p className="mt-2 text-slate-300">
            {people.paid.length + people.unpaid.length} participants ·{" "}
            {people.paid.length} paid · {people.unpaid.length} form only
          </p>
        </div>
        <ListExportButton
          dataset="event_participants"
          label="Download Participants"
          filters={{ eventId: id }}
          className="gap-1.5 bg-white/10 border-white/20 text-white hover:bg-white/20"
        />
      </div>
      {(["paid", "unpaid"] as const).map((group) => (
        <section key={group} className="rounded-2xl border bg-white p-5">
          <h2 className="mb-4 text-xl font-semibold">
            {group === "paid"
              ? "Paid registrations"
              : "Unpaid · form registrations"}{" "}
            ({people[group].length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  {[
                    "Name",
                    "Email",
                    "Mobile",
                    "Registered / paid",
                    ...(group === "paid" ? ["Donation"] : []),
                  ].map((h) => (
                    <th key={h} className="p-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {people[group].map((p) => (
                  <tr key={p.id} className="border-b">
                    <td className="p-3 font-medium">{p.name}</td>
                    <td className="p-3">{p.email || "—"}</td>
                    <td className="p-3">{p.phone || "—"}</td>
                    <td className="p-3">
                      {new Date(p.createdAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}{" "}
                      IST
                    </td>
                    {group === "paid" && (
                      <td className="p-3">
                        ₹{p.amount?.toLocaleString("en-IN")}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {!people[group].length && (
              <p className="p-6 text-slate-500">
                No {group} registrations yet.
              </p>
            )}
          </div>
        </section>
      ))}
      <EventEditor event={event} />
    </div>
  );
}
