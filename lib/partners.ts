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
