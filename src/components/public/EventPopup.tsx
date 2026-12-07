"use client";

import dynamic from "next/dynamic";

// Public event data arrives with the page, avoiding a client API waterfall.
// Download the dialog only when there is an active event to show.
const EventPopupDialog = dynamic(
  () => import("./EventPopupDialog").then((module) => module.EventPopupDialog),
  { ssr: false },
);

export interface PublicEvent {
  id: string;
  title: string;
  description: string;
  image: string | null;
  date: string;
  endDate: string;
  minimumDonation: number;
}
export function EventPopup({ events }: { events: PublicEvent[] }) {
  return events.length ? <EventPopupDialog events={events} /> : null;
}
