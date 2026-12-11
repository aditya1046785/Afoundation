import type { z } from "zod";
import { eventSchema, registerSchema } from "@/lib/validations";
import { generateSlug } from "@/lib/utils";

export type RegisterFormInput = z.input<typeof registerSchema>;
export type RegisterFormOutput = z.infer<typeof registerSchema>;

export function shouldRefreshCaptchaOnError(status: number): boolean {
  return status === 400 || status === 429;
}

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

export const EMPTY_EDITABLE_EVENT: EditableEvent = {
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

export function toLocalIstDate(value: string): string {
  return value
    ? new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    : "";
}

export function toLocalIstTime(value: string): string {
  return value
    ? new Date(value).toLocaleTimeString("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
}

export function toEditableEventForm(event: EditableEvent): EditableEvent {
  return {
    ...event,
    image: event.image || "",
    date: toLocalIstDate(event.date),
    endDate: toLocalIstDate(event.endDate),
    endTime: event.endTime || "",
    time: /^\d{2}:\d{2}$/.test(event.time) ? event.time : toLocalIstTime(event.date),
  };
}

export function validateEventForm(form: EditableEvent) {
  const parsed = eventSchema.safeParse({
    ...form,
    slug: form.slug || generateSlug(form.title),
  });
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues.map((issue) => `${issue.path.join(" ")}: ${issue.message}`).join(". "),
    };
  }
  return { success: true as const, data: parsed.data };
}

export function formatEventPopupDate(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function stripEventMarkup(value: string): string {
  return value.replace(/<[^>]*>/g, " ");
}

export function buildEventDonateHref(eventId: string): string {
  return `/donate?event=${encodeURIComponent(eventId)}`;
}

export function saveQuickDonationPrefill(
  donorName: FormDataEntryValue | null,
  donorEmail: FormDataEntryValue | null,
  donorPhone: FormDataEntryValue | null,
) {
  try {
    sessionStorage.setItem(
      "nirashray-quick-donation",
      JSON.stringify({ donorName, donorEmail, donorPhone }),
    );
  } catch {
    /* Registration still succeeds when browser storage is disabled. */
  }
}
