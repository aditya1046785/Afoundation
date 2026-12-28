export interface HeroGalleryPhoto {
  id: string;
  imageUrl: string;
  alt: string;
  albumSlug: string;
}

export interface HeroDeckCard {
  cardKey: number;
  depth: 0 | 1 | 2;
  photo: HeroGalleryPhoto;
}

export interface HeroDeckPose {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  opacity: number;
  zIndex: number;
}

const CUTOUT_TRANSFORM = "c_fill,ar_10:11,g_auto";
const TRANSFORM_SEGMENT_RE = /^(?:(?:a|ar|b|bo|c|co|cs|d|dl|dn|dpr|e|f|fl|g|h|if|l|o|q|r|t|u|w|x|y|z)_|\$)/;

const DECK_POSES: Record<0 | 1 | 2, HeroDeckPose> = {
  0: { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, zIndex: 30 },
  1: { x: 22, y: 14, rotate: 5, scale: 0.94, opacity: 1, zIndex: 20 },
  2: { x: 40, y: 28, rotate: 9.5, scale: 0.88, opacity: 0.92, zIndex: 10 },
};

export const HERO_PHOTO_EASE = [0.22, 1, 0.36, 1] as const;

export function getHeroCardEntryPose(dir: number, pose: HeroDeckPose, reduced: boolean) {
  if (reduced) return { ...pose, opacity: 0 };
  if (dir < 0) return { x: -115, y: -18, rotate: -9, scale: 0.94, opacity: 0, zIndex: 40 };
  return { x: 52, y: 36, rotate: 12, scale: 0.82, opacity: 0, zIndex: 5 };
}

export function getHeroCardExitPose(dir: number, reduced: boolean) {
  if (reduced) return { opacity: 0, transition: { duration: 0.25 } };
  if (dir >= 0) {
    return {
      x: -118, y: -22, rotate: -10, scale: 0.92, opacity: 0, zIndex: 40,
      transition: { duration: 0.48, ease: HERO_PHOTO_EASE, zIndex: { duration: 0 } },
    };
  }
  return {
    x: 52, y: 36, rotate: 12, scale: 0.82, opacity: 0, zIndex: 5,
    transition: { duration: 0.38, ease: HERO_PHOTO_EASE, zIndex: { duration: 0 } },
  };
}

export function wrapGalleryIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function getHeroDeckPose(depth: 0 | 1 | 2, reducedMotion: boolean): HeroDeckPose {
  if (!reducedMotion) return DECK_POSES[depth];
  if (depth === 0) return { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, zIndex: 30 };
  if (depth === 1) return { x: 14, y: 10, rotate: 0, scale: 0.96, opacity: 0.72, zIndex: 20 };
  return { x: 28, y: 20, rotate: 0, scale: 0.92, opacity: 0.45, zIndex: 10 };
}

export function buildHeroDeckCards(photos: HeroGalleryPhoto[], step: number): HeroDeckCard[] {
  const total = photos.length;
  if (total === 0) return [];
  const depthCount = Math.min(3, total);
  const cards: HeroDeckCard[] = [];
  for (let d = 0; d < depthCount; d++) {
    const depth = d as 0 | 1 | 2;
    cards.push({
      cardKey: step + depth,
      depth,
      photo: photos[wrapGalleryIndex(step + depth, total)],
    });
  }
  return cards;
}

export function isSafeHeroImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Add subject-aware 10:11 crop to unsigned Cloudinary uploads without an existing crop. */
export function getHeroCutoutImageUrl(src: string): string {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return src;
  }
  if (url.protocol !== "https:" || url.hostname !== "res.cloudinary.com") return src;
  if (url.port || url.username || url.password || url.search) return src;
  const match = url.pathname.match(/^\/([^/]+)\/image\/upload\/(.+)$/);
  if (!match || match[2].startsWith("s--")) return src;

  const segments = match[2].split("/");
  if (hasExistingCrop(segments)) return src;
  url.pathname = `/${match[1]}/image/upload/${CUTOUT_TRANSFORM}/${segments.join("/")}`;
  return url.toString();
}

function hasExistingCrop(segments: string[]): boolean {
  for (let i = 0; i < segments.length - 1; i++) {
    const segment = segments[i];
    if (!TRANSFORM_SEGMENT_RE.test(segment)) return false;
    if (/(?:^|,)(?:c|ar)_/.test(segment)) return true;
  }
  return false;
}
