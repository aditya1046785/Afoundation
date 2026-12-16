import type { NextConfig } from "next";
import { optimizedImageHosts } from "./src/lib/image-delivery";

const nextConfig: NextConfig = {
  // Trade separate CSS caching for a faster first render on slow connections.
  // Next 16's experimental option is covered by the production browser checks.
  experimental: { inlineCss: true },
  async headers() {
    const privatePages = ["/admin/:path*", "/member/:path*", "/login", "/register", "/pending-approval"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
    return [...privatePages, { source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
    ] }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [50, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: `/${process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "*"}/image/upload/**`,
      },
      ...optimizedImageHosts.map((hostname) => ({ protocol: "https" as const, hostname })),
    ],
  },
};

export default nextConfig;
