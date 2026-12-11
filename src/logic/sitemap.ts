import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";

const SITE_URL = "https://nirashrayfoundation.in";
const PUBLIC_PATHS = [
  "", "/about", "/blog", "/contact", "/donate", "/downloads",
  "/events", "/gallery", "/team", "/donation-privacy-policy",
  "/refund-and-cancellation-policy", "/terms-and-conditions",
];

type SitemapDb = Pick<typeof prisma, "blogPost" | "galleryAlbum">;

/** Build dynamic sitemap entries with published blog posts and visible gallery albums. */
export async function buildSitemapEntries(db: SitemapDb = prisma): Promise<MetadataRoute.Sitemap> {
  const [posts, albums] = await Promise.all([
    db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
    db.galleryAlbum.findMany({
      where: { isVisible: true },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    ...PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
      lastModified: post.updatedAt,
    })),
    ...albums.map((album) => ({
      url: `${SITE_URL}/gallery/${encodeURIComponent(album.slug)}`,
      lastModified: album.updatedAt,
    })),
  ];
}
