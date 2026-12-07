import assert from "node:assert/strict";
import { test } from "node:test";
import { getImageProps } from "next/image";
import { cloudinaryImageUrl, cloudinaryLoader, usesNextImageOptimizer } from "../src/lib/image-delivery";

const base = "https://res.cloudinary.com/foundation/image/upload/";

test("Cloudinary delivery preserves versioned public IDs and resizes at the CDN", () => {
  assert.equal(cloudinaryLoader({ src: `${base}v123/events/photo%20one.jpg`, width: 640 }), `${base}c_limit,w_640,f_auto,q_auto/v123/events/photo%20one.jpg`);
  assert.equal(cloudinaryLoader({ src: `${base}my_folder/photo.jpg`, width: 320, quality: 70 }), `${base}c_limit,w_320,f_auto,q_70/my_folder/photo.jpg`);
});

test("delivery resize follows existing crops and effects", () => {
  assert.equal(cloudinaryImageUrl(`${base}c_fill,w_1200,h_800/e_grayscale/v123/folder/photo.jpg`, 400), `${base}c_fill,w_1200,h_800/e_grayscale/c_limit,w_400,f_auto,q_auto/v123/folder/photo.jpg`);
});

test("Next generates responsive Cloudinary srcsets without its optimizer endpoint", () => {
  const { props } = getImageProps({
    src: `${base}v123/photo.jpg`, alt: "Photo", fill: true,
    sizes: "(max-width: 768px) 100vw, 50vw", loader: cloudinaryLoader,
  });
  assert.ok(props.srcSet?.includes("w_640"));
  assert.ok(props.srcSet?.includes("w_1080"));
  assert.ok(!props.srcSet?.includes("/_next/image"));
  assert.equal(props.loading, "lazy");
});

test("signed, private and non-Cloudinary sources are not rewritten", () => {
  for (const src of [
    `${base}s--signature--/v123/photo.jpg`,
    `${base}v123/photo.jpg?__cld_token__=token`,
    "https://res.cloudinary.com/foundation/image/authenticated/photo.jpg",
    "https://res.cloudinary.com.evil.example/foundation/image/upload/photo.jpg",
    "http://res.cloudinary.com/foundation/image/upload/photo.jpg",
    "/hero-bg.jpg", "data:image/png;base64,abc", "blob:https://example.com/id",
  ]) {
    assert.equal(cloudinaryImageUrl(src, 400), null);
    assert.equal(cloudinaryLoader({ src, width: 400 }), src);
  }
});

test("Next optimizer is limited to local files and trusted bundled sources", () => {
  assert.equal(usesNextImageOptimizer("/hero-bg.jpg"), true);
  assert.equal(usesNextImageOptimizer("https://lh3.googleusercontent.com/aida-public/photo"), true);
  for (const src of ["https://example.com/photo.jpg", "http://localhost/photo", "//example.com/photo", "https://lh3.googleusercontent.com:444/photo", "data:image/png;base64,abc"]) {
    assert.equal(usesNextImageOptimizer(src), false);
  }
});
