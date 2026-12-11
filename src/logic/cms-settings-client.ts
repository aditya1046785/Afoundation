import { toast } from "sonner";
import { safeJsonParse } from "@/lib/utils";

export interface NavLink {
  label: string;
  url: string;
}

export const CMS_GENERAL_KEYS = {
  org: ["org_name", "org_tagline", "org_description", "org_logo", "registration_number"],
  signature: ["admin_signature"],
  contact: ["contact_phone", "contact_email", "contact_address", "contact_city", "contact_state", "contact_pincode", "contact_map_embed"],
  social: ["social_facebook", "social_instagram", "social_twitter", "social_youtube", "social_linkedin"],
  legal: ["footer_copyright", "footer_legal_text", "privacy_policy_url", "terms_url"],
} as const;

export const CMS_HOME_KEYS = {
  hero: ["hero_badge_text", "hero_heading", "hero_subheading", "hero_description_suffix", "hero_image", "hero_cta1_text", "hero_cta1_link", "hero_cta2_text", "hero_cta2_link"],
  stats: ["impact_stat1_number", "impact_stat1_label", "impact_stat1_icon", "impact_stat2_number", "impact_stat2_label", "impact_stat2_icon", "impact_stat3_number", "impact_stat3_label", "impact_stat3_icon", "impact_stat4_number", "impact_stat4_label", "impact_stat4_icon"],
  about: ["about_brief_eyebrow", "about_brief_heading", "about_brief_text", "about_brief_image", "about_brief_highlights", "about_brief_cta_text", "about_brief_cta_link"],
  causes: ["causes_eyebrow", "causes_heading", "causes_subtext", "causes_card_cta_text", "cause1_title", "cause1_description", "cause1_icon", "cause2_title", "cause2_description", "cause2_icon", "cause3_title", "cause3_description", "cause3_icon"],
  donateCta: ["donate_cta_eyebrow", "donate_cta_heading", "donate_cta_subtext", "donate_cta_button_text", "donate_cta_trust_text", "donate_amounts"],
  testimonials: ["testimonials_eyebrow", "testimonials_heading", "testimonial1_name", "testimonial1_designation", "testimonial1_quote", "testimonial1_image", "testimonial2_name", "testimonial2_designation", "testimonial2_quote", "testimonial2_image", "testimonial3_name", "testimonial3_designation", "testimonial3_quote", "testimonial3_image"],
  sections: ["team_section_heading", "team_section_subtext", "blog_section_heading", "blog_section_subtext", "gallery_section_heading", "gallery_section_subtext"],
} as const;

export function pickSettingsSubset(values: Record<string, string>, keys: readonly string[]) {
  return keys.reduce((acc, key) => {
    acc[key] = values[key] || "";
    return acc;
  }, {} as Record<string, string>);
}

/** Persist a subset of site-settings keys via PUT/POST and display toast feedback. */
export async function saveSiteSettingsSection(
  keys: readonly string[],
  values: Record<string, string>,
  options?: {
    method?: "PUT" | "POST";
    successMessage?: string;
    errorMessage?: string;
    catchMessage?: string;
  },
): Promise<boolean> {
  const payload = pickSettingsSubset(values, keys);
  try {
    const res = await fetch("/api/site-settings", {
      method: options?.method ?? "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (result.success) {
      toast.success(options?.successMessage ?? "Settings saved!");
      return true;
    }
    toast.error(options?.errorMessage ?? "Failed to save.");
    return false;
  } catch {
    toast.error(options?.catchMessage ?? "An error occurred.");
    return false;
  }
}

/** Load all site settings key/value pairs from /api/site-settings. */
export async function loadAllSiteSettings(): Promise<Record<string, string> | null> {
  const res = await fetch("/api/site-settings");
  const data = await res.json();
  if (data.success && data.data) return data.data as Record<string, string>;
  return null;
}

/** Persist full settings map via POST /api/site-settings. */
export async function saveAllSiteSettings(
  settings: Record<string, string>,
  successMessage: string,
  options?: {
    useServerError?: boolean;
    errorMessage?: string;
    catchMessage?: string;
  },
): Promise<boolean> {
  try {
    const res = await fetch("/api/site-settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (data.success) {
      toast.success(successMessage);
      return true;
    }
    const fallback = options?.errorMessage ?? "Failed to save.";
    toast.error(options?.useServerError ? (data.error || fallback) : fallback);
    return false;
  } catch (err) {
    if (options?.catchMessage) {
      toast.error(options.catchMessage);
      return false;
    }
    throw err;
  }
}

/** Parse a JSON-encoded navigation link array with safe fallback. */
export function parseNavLinks(raw?: string): NavLink[] {
  return safeJsonParse<NavLink[]>(raw || "[]", []);
}

/** Append an empty navigation link entry. */
export function addNavLink(links: NavLink[]): NavLink[] {
  return [...links, { label: "", url: "" }];
}

/** Remove a navigation link entry by index. */
export function removeNavLink(links: NavLink[], index: number): NavLink[] {
  return links.filter((_, i) => i !== index);
}

/** Update a field on a navigation link entry by index. */
export function updateNavLink(
  links: NavLink[],
  index: number,
  field: "label" | "url",
  value: string,
): NavLink[] {
  const next = [...links];
  next[index] = { ...next[index], [field]: value };
  return next;
}
