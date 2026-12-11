import type { MetadataRoute } from "next";
import { buildSitemapEntries } from "@/logic/sitemap";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries();
}
