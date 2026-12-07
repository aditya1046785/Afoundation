"use client";

import Image, { type ImageProps } from "next/image";
import { cloudinaryImageUrl, cloudinaryLoader, usesNextImageOptimizer } from "@/lib/image-delivery";

/** Cloudinary delivers uploads; Next optimizes local files and bundled hosts. */
export default function SiteImage({ src, alt, loader, unoptimized, ...props }: ImageProps) {
  const cloudinary = typeof src === "string" && cloudinaryImageUrl(src, 800) !== null;
  const direct = typeof src === "string" && !cloudinary && !usesNextImageOptimizer(src);
  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      loader={loader ?? (cloudinary ? cloudinaryLoader : undefined)}
      unoptimized={unoptimized ?? (!loader && direct)}
    />
  );
}
