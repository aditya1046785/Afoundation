import Image from "@/components/ui/site-image";
import { ArrowRight, CalendarDays, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { PublicEvent } from "./EventPopup";
import { formatEventPopupDate, stripEventMarkup } from "@/logic/signup-event-client";

/** Left-hand cover image and invitation banner for the event popup. */
export function EventPopupMediaPane({ image, title }: { image: string | null; title: string }) {
  return (
    <div className="relative min-h-44 overflow-hidden bg-[#18243c] md:min-h-[500px]">
      {image && (
        <Image loading="eager" fetchPriority="high" fill sizes="(min-width: 768px) 364px, 100vw" src={image} alt={title} className="absolute inset-0 h-full w-full object-cover opacity-80" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#18243c] via-transparent to-transparent" />
      <div className="absolute bottom-6 left-6 right-6 text-white">
        <span className="rounded-full bg-[#ffe0d5] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#7d321d]">You’re invited</span>
        <p className="mt-4 hidden text-3xl font-semibold leading-tight md:block">
          A little time.<br />A lasting difference.
        </p>
      </div>
    </div>
  );
}

/** Event schedule, stripped description, and free registration CTA. */
export function EventPopupDetailsView({ event, onJoin }: { event: PublicEvent; onJoin: () => void }) {
  return (
    <>
      <div className="my-5 grid gap-3 rounded-2xl border border-[#18243c]/10 bg-white p-4 text-sm">
        <div className="flex gap-3">
          <CalendarDays className="h-5 w-5 shrink-0 text-[#a64730]" />
          <div>
            <p className="text-xs font-semibold uppercase text-[#667085]">Starts</p>
            {formatEventPopupDate(event.date)}
          </div>
        </div>
        <div className="pl-8">
          <p className="text-xs font-semibold uppercase text-[#667085]">Ends</p>
          {formatEventPopupDate(event.endDate)}
          <p className="mt-1 text-xs text-[#667085]">India Standard Time</p>
        </div>
      </div>
      <p className="max-h-36 overflow-y-auto whitespace-pre-line text-sm leading-6 text-[#526078]">
        {stripEventMarkup(event.description)}
      </p>
      <button onClick={onJoin} className="mt-6 flex w-full items-center justify-between rounded-xl bg-[#18243c] px-5 py-3.5 font-semibold text-white hover:bg-[#293b60]">
        Join now <ArrowRight className="h-4 w-4" />
      </button>
      <p className="mt-2 text-center text-xs text-[#667085]">Registration is free. Your support is optional.</p>
    </>
  );
}

/** Free event registration form inside the popup dialog. */
export function EventPopupJoinForm({
  busy, error, onSubmit, onBack,
}: {
  busy: boolean;
  error: string;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-4">
      <label className="block text-sm font-medium">
        Full name *
        <Input className="mt-1 bg-white" name="name" autoComplete="name" required minLength={2} maxLength={120} />
      </label>
      <label className="block text-sm font-medium">
        Mobile number
        <Input className="mt-1 bg-white" name="phone" type="tel" autoComplete="tel-national" inputMode="tel" pattern="[6-9][0-9]{9}" placeholder="10-digit Indian mobile number" />
      </label>
      <label className="block text-sm font-medium">
        Email address
        <Input className="mt-1 bg-white" name="email" type="email" autoComplete="email" maxLength={254} />
      </label>
      <p className="text-xs text-[#526078]">Provide at least one: mobile number or email.</p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-[#18243c] p-3 font-semibold text-white disabled:opacity-50">
        {busy ? "Saving…" : "Confirm registration"}
      </button>
      <button type="button" onClick={onBack} className="w-full text-sm underline">Back to event</button>
    </form>
  );
}

/** Confirmation view after free event registration succeeds. */
export function EventPopupSuccessView() {
  return (
    <div className="my-7">
      <CheckCircle2 className="mb-4 h-10 w-10 text-emerald-700" />
      <p className="leading-7">
        Your registration is saved. We look forward to seeing you. You can also support this event with a donation.
      </p>
    </div>
  );
}
