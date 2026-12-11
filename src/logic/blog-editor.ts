import type { z } from "zod";
import { blogPostSchema } from "@/lib/validations";

export type BlogFormData = z.input<typeof blogPostSchema>;

export const BLOG_CATEGORIES = [
  "Impact Stories",
  "Field Updates",
  "Announcements",
  "Events",
  "Volunteer Stories",
  "Donor Spotlight",
  "Health & Welfare",
  "Education",
  "Community",
  "Policy & Advocacy",
] as const;

export const EMPTY_BLOG_FORM: BlogFormData = {
  status: "DRAFT",
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  featuredImage: "",
  category: "",
  tags: "",
};

/** Map an API blog post record to editable form defaults. */
export function toBlogEditFormValues(post: Record<string, unknown>): BlogFormData {
  return {
    title: String(post.title || ""),
    slug: String(post.slug || ""),
    excerpt: String(post.excerpt || ""),
    content: String(post.content || ""),
    featuredImage: String(post.featuredImage || ""),
    category: String(post.category || ""),
    tags: String(post.tags || ""),
    status: (post.status as BlogFormData["status"]) || "DRAFT",
  };
}

/** Strip HTML tags with empty-string replacement and compute word, char, and reading time metrics. */
export function computeBlogTextStats(html?: string) {
  const text = html?.replace(/<[^>]*>/g, "") || "";
  const trimmed = text.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  return {
    wordCount,
    charCount: text.length,
    readingTime: Math.ceil(wordCount / 200),
  };
}

export function normalizeEditorLinkUrl(url: string): string {
  return url.startsWith("http") ? url : `https://${url}`;
}
