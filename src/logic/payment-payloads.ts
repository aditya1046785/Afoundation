import type { z } from "zod";
import { autopaySchema, donationSchema } from "@/lib/validations";
import { crowdfundingCauses } from "@/components/public/home/crowdfundingData";

export type DonationFormData = z.input<typeof donationSchema>;
export type AutopayFormData = z.input<typeof autopaySchema>;

interface DonorBaseInput {
  amount: number;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
  donorPAN?: string;
  wants80G?: boolean;
  purpose?: string;
  message?: string;
  referralCode?: string;
}

function normalizeDonorBasePayload(data: DonorBaseInput) {
  const payload: DonorBaseInput & Record<string, unknown> = {
    amount: data.amount,
    donorName: data.donorName.trim(),
    donorEmail: data.donorEmail.trim(),
    wants80G: data.wants80G,
  };

  const donorPhone = data.donorPhone?.trim();
  const donorPAN = data.donorPAN?.trim();
  const purpose = data.purpose?.trim();
  const message = data.message?.trim();
  const cleanedReferralCode = data.referralCode?.trim();

  if (donorPhone) payload.donorPhone = donorPhone;
  if (data.wants80G && donorPAN) payload.donorPAN = donorPAN.toUpperCase();
  if (purpose) payload.purpose = purpose;
  if (message) payload.message = message;
  if (cleanedReferralCode) payload.referralCode = cleanedReferralCode;

  return payload;
}

/** Normalize one-time donation payload including event or crowdfunding campaign attribution. */
export function normalizeDonationPayload(
  data: DonationFormData,
  options: { event?: { id: string; title: string }; campaignId?: string; campaignTitle?: string } = {},
) {
  const payload = normalizeDonorBasePayload(data);
  if (options.event) {
    payload.eventId = options.event.id;
    payload.purpose = options.event.title;
  } else if (options.campaignId) {
    payload.donationType = "crowdfunding";
    payload.crowdfundingCampaignId = options.campaignId;
    if (options.campaignTitle) payload.crowdfundingCampaignTitle = options.campaignTitle;
  }
  return payload;
}

/** Normalize recurring autopay subscription payload. */
export function normalizeAutopayPayload(data: AutopayFormData) {
  return {
    ...normalizeDonorBasePayload(data),
    frequency: data.frequency,
  };
}

export function resolveSelectedPurpose(input: {
  eventTitle?: string;
  customPurpose?: string;
  campaignTitle?: string;
  causeSlug?: string | null;
}) {
  const campaignPurpose = input.campaignTitle ? `Crowdfunding - ${input.campaignTitle}` : "";
  const causePurpose = crowdfundingCauses.find((cause) => cause.slug === input.causeSlug)?.title || "";
  return input.eventTitle || input.customPurpose || campaignPurpose || causePurpose;
}

export function buildDonatePurposeOptions(selectedPurpose: string, purposes: string[]) {
  if (!selectedPurpose || purposes.includes(selectedPurpose)) return purposes;
  return [selectedPurpose, ...purposes];
}

export const QUICK_DONATION_STORAGE_KEY = "nirashray-quick-donation";

export function readQuickDonationSession(): Record<string, unknown> | null {
  try {
    const stored = sessionStorage.getItem(QUICK_DONATION_STORAGE_KEY);
    if (!stored) return null;
    sessionStorage.removeItem(QUICK_DONATION_STORAGE_KEY);
    const donor: unknown = JSON.parse(stored);
    if (!donor || typeof donor !== "object") return null;
    return donor as Record<string, unknown>;
  } catch (storageErr) {
    console.warn("Could not read quick-donation from sessionStorage:", storageErr);
    return null;
  }
}

/** Validate integer quick-donation amount >= 100 INR. */
export function isValidQuickDonationAmount(amount: number): boolean {
  return Number.isFinite(amount) && amount >= 100 && Number.isInteger(amount);
}

/** Extract and trim quick-donation donor fields, clearing PAN when 80G is declined. */
export function extractQuickDonorFields(data: FormData, wants80G: boolean): Record<string, string> {
  const donor = Object.fromEntries(
    ["donorName", "donorPhone", "donorEmail", "donorPAN"].map((key) => [
      key,
      String(data.get(key) || "").trim(),
    ]),
  );
  if (!wants80G) donor.donorPAN = "";
  return donor;
}

/** Persist quick-donation donor context in sessionStorage for checkout handoff. */
export function writeQuickDonationSession(donor: Record<string, string>, wants80G: boolean): void {
  try {
    sessionStorage.setItem(QUICK_DONATION_STORAGE_KEY, JSON.stringify({ ...donor, wants80G }));
  } catch {
    /* Checkout can collect details if browser storage is disabled. */
  }
}

/** Build the /donate handoff URL with purpose and amount query parameters. */
export function buildQuickDonateUrl(cause: string, amount: string): string {
  return `/donate?${new URLSearchParams({ purpose: cause, amount })}`;
}
