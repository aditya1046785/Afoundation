import type { ImageLoaderProps } from "next/image";

// These are the external sources bundled with the site. Other CMS URLs still
// render directly, without making the Next optimizer an unrestricted proxy.
export const optimizedImageHosts = ["lh3.googleusercontent.com", "images.unsplash.com"];

export function cloudinaryImageUrl(src: string, width: number, quality?: number): string | null {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "res.cloudinary.com" || url.port || url.username || url.password) return null;
  const match = url.pathname.match(/^\/([^/]+)\/image\/upload\/(.+)$/);
  if (!match || match[2].startsWith("s--") || url.search) return null;

  // Keep existing crops/effects before the delivery resize, and preserve version
  // numbers, folders, escaped public IDs and extensions verbatim.
  const segments = match[2].split("/");
  let index = 0;
  while (index < segments.length - 1 && /^(?:(?:a|ar|b|bo|c|co|cs|d|dl|dn|dpr|e|f|fl|g|h|if|l|o|q|r|t|u|w|x|y|z)_|\$)/.test(segments[index])) index++;
  const transformation = `c_limit,w_${Math.max(1, Math.round(width))},f_auto,q_${quality ?? "auto"}`;
  segments.splice(index, 0, transformation);
  url.pathname = `/${match[1]}/image/upload/${segments.join("/")}`;
  return url.toString();
}

export function cloudinaryLoader({ src, width, quality }: ImageLoaderProps): string {
  return cloudinaryImageUrl(src, width, quality) ?? src;
}

export function usesNextImageOptimizer(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && !url.port && !url.username && !url.password && optimizedImageHosts.includes(url.hostname);
  } catch {
    return false;
  }
}
