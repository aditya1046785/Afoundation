import { z } from "zod";

export const PARTNERS_SETTING_KEY = "homepage_partners";
const webUrl = z.string().trim().max(2048).url("Enter a valid website URL.").refine(
  (value) => /^https?:\/\//i.test(value),
  "Use an http:// or https:// URL.",
);
export const partnerSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1, "Company name is required.").max(120),
  src: webUrl,
  href: webUrl,
});
export const partnersSchema = z.array(partnerSchema).max(100).refine(
  (partners) => new Set(partners.map((partner) => partner.id)).size === partners.length,
  "Each partner must have a unique ID.",
);
export type Partner = z.infer<typeof partnerSchema>;

export function parsePartners(value?: string): Partner[] {
  if (!value) return [];
  try {
    const result = partnersSchema.safeParse(JSON.parse(value));
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

export const PARTNER_AMOUNT = 110000; // INR paise; always determined by the server.
export const partnerApplicationSchema = partnerSchema.omit({ id: true, src: true }).extend({
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z.string().trim().max(30).optional(),
  message: z.string().trim().max(2000).optional(),
  mode: z.enum(["PAID", "REQUEST"]),
});

export function isPartnerPayment(payment: { order_id?: string | null; status?: string; amount?: number | string; currency?: string }, orderId: string) {
  return payment.order_id === orderId && payment.status === "captured" && Number(payment.amount) === PARTNER_AMOUNT && payment.currency === "INR";
}
