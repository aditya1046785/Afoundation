import { getImageProps } from "next/image";
import { cloudinaryImageUrl, cloudinaryLoader, usesNextImageOptimizer } from "@/lib/image-delivery";

/** Match SiteImage's responsive URL selection so the preload is reused. */
export function ImagePreload({ src, sizes }: { src: string; sizes: string }) {
  const cloudinary = cloudinaryImageUrl(src, 800) !== null;
  const { props } = getImageProps({
    src, alt: "", fill: true, sizes,
    loader: cloudinary ? cloudinaryLoader : undefined,
    unoptimized: !cloudinary && !usesNextImageOptimizer(src),
  });
  return <link rel="preload" as="image" href={props.src} imageSrcSet={props.srcSet} imageSizes={props.sizes} fetchPriority="high" />;
}
