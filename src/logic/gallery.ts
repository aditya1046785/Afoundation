import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { revalidatePublicContent } from "@/lib/public-cache";
import type { AlbumInput } from "@/lib/validations";
import prisma from "@/lib/prisma";
import { isSafeHeroImageUrl, type HeroGalleryPhoto } from "@/logic/hero-gallery";

type SessionLike = { user?: { role: string } | null } | null;

export function isGalleryAdmin(session: SessionLike): boolean {
  return Boolean(session?.user && ["SUPER_ADMIN", "ADMIN"].includes(session.user.role));
}

export async function listGalleryAlbums(adminMode: boolean) {
  const where: Prisma.GalleryAlbumWhereInput = {};
  if (!adminMode) {
    where.isVisible = true;
  }
  return prisma.galleryAlbum.findMany({
    where,
    include: { _count: { select: { photos: true } } },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function createGalleryAlbum(input: AlbumInput) {
  const existing = await prisma.galleryAlbum.findUnique({ where: { slug: input.slug } });
  if (existing) {
    return { status: 400, body: { success: false, error: "Slug already exists" } };
  }
  const album = await prisma.galleryAlbum.create({ data: input });
  revalidatePublicContent();
  return { status: 201, body: { success: true, data: album } };
}

export async function updateGalleryAlbum(id: string, data: Prisma.GalleryAlbumUpdateInput) {
  const album = await prisma.galleryAlbum.update({ where: { id }, data });
  revalidatePublicContent();
  return album;
}

export async function deleteGalleryAlbum(id: string) {
  await prisma.galleryAlbum.delete({ where: { id } }); // Cascades to photos
  revalidatePublicContent();
}

export async function listGalleryPhotos(albumId: string) {
  return prisma.galleryPhoto.findMany({
    where: { albumId },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function createGalleryPhoto(input: {
  albumId: string;
  imageUrl: string;
  caption?: string | null;
  displayOrder?: number;
}) {
  const photo = await prisma.galleryPhoto.create({
    data: {
      albumId: input.albumId,
      imageUrl: input.imageUrl,
      caption: input.caption,
      displayOrder: input.displayOrder || 0,
    },
  });
  revalidatePublicContent();
  return photo;
}

export async function deleteGalleryPhoto(id: string) {
  await prisma.galleryPhoto.delete({ where: { id } });
  revalidatePublicContent();
}

/** List visible gallery albums for public /gallery with photo count and first cover photo. */
export async function listPublicGalleryAlbums() {
  return prisma.galleryAlbum.findMany({
    where: { isVisible: true },
    include: {
      _count: { select: { photos: true } },
      photos: { take: 1, orderBy: { displayOrder: "asc" } },
    },
    orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }],
  });
}

/** Request-cached visible gallery album lookup by slug with ordered photos. */
export const getPublicGalleryAlbumBySlug = cache((slug: string) =>
  prisma.galleryAlbum.findUnique({
    where: { slug, isVisible: true },
    include: { photos: { orderBy: { displayOrder: "asc" } } },
  }),
);

/** List visible admin-uploaded gallery photos for the homepage hero deck. */
export async function listHeroGalleryPhotos(limit = 18): Promise<HeroGalleryPhoto[]> {
  const photos = await prisma.galleryPhoto.findMany({
    where: { album: { isVisible: true } },
    select: {
      id: true,
      imageUrl: true,
      caption: true,
      album: { select: { title: true, slug: true } },
    },
    orderBy: [
      { album: { isFeatured: "desc" } },
      { album: { displayOrder: "asc" } },
      { album: { createdAt: "desc" } },
      { displayOrder: "asc" },
      { createdAt: "desc" },
    ],
    take: limit,
  });

  const items: HeroGalleryPhoto[] = [];
  for (const photo of photos) {
    const imageUrl = photo.imageUrl.trim();
    if (!isSafeHeroImageUrl(imageUrl)) continue;
    items.push({
      id: photo.id,
      imageUrl,
      alt: photo.caption?.trim() || photo.album.title,
      albumSlug: photo.album.slug,
    });
  }
  return items;
}
