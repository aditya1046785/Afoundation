import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildHeroDeckCards,
  getHeroCutoutImageUrl,
  getHeroDeckPose,
  isSafeHeroImageUrl,
  wrapGalleryIndex,
  type HeroGalleryPhoto,
} from "../src/logic/hero-gallery";

const base = "https://res.cloudinary.com/foundation/image/upload/";

function makePhotos(count: number): HeroGalleryPhoto[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `p${idx + 1}`,
    imageUrl: `${base}v123/gallery/photo-${idx + 1}.jpg`,
    alt: `Photo ${idx + 1}`,
    albumSlug: `album-${idx + 1}`,
  }));
}

test("wrapGalleryIndex cycles cleanly forward and backward", () => {
  assert.equal(wrapGalleryIndex(0, 0), 0);
  assert.equal(wrapGalleryIndex(0, 4), 0);
  assert.equal(wrapGalleryIndex(5, 4), 1);
  assert.equal(wrapGalleryIndex(-1, 4), 3);
  assert.equal(wrapGalleryIndex(-5, 4), 3);
});

test("buildHeroDeckCards handles 0, 1, 2, 3 and 5 photos with monotonic keys", () => {
  assert.deepEqual(buildHeroDeckCards([], 0), []);

  const one = buildHeroDeckCards(makePhotos(1), 4);
  assert.equal(one.length, 1);
  assert.equal(one[0].cardKey, 4);
  assert.equal(one[0].photo.id, "p1");

  const two = buildHeroDeckCards(makePhotos(2), 1);
  assert.deepEqual(
    two.map((c) => [c.cardKey, c.depth, c.photo.id]),
    [
      [1, 0, "p2"],
      [2, 1, "p1"],
    ],
  );

  const three = buildHeroDeckCards(makePhotos(3), 2);
  assert.deepEqual(
    three.map((c) => [c.cardKey, c.depth, c.photo.id]),
    [
      [2, 0, "p3"],
      [3, 1, "p1"],
      [4, 2, "p2"],
    ],
  );
});

test("getHeroDeckPose flattens rotation for reduced motion", () => {
  assert.equal(getHeroDeckPose(1, false).rotate, 5);
  assert.equal(getHeroDeckPose(1, true).rotate, 0);
  assert.equal(getHeroDeckPose(0, true).opacity, 1);
});

test("getHeroCutoutImageUrl applies subject-aware crop only to unsigned uncropped Cloudinary URLs", () => {
  assert.equal(
    getHeroCutoutImageUrl(`${base}v123/gallery/seva.jpg`),
    `${base}c_fill,ar_10:11,g_auto/v123/gallery/seva.jpg`,
  );
  assert.equal(
    getHeroCutoutImageUrl(`${base}q_auto/v123/gallery/seva.jpg`),
    `${base}c_fill,ar_10:11,g_auto/q_auto/v123/gallery/seva.jpg`,
  );
  assert.equal(
    getHeroCutoutImageUrl(`${base}c_fill,w_800,h_600/v123/gallery/seva.jpg`),
    `${base}c_fill,w_800,h_600/v123/gallery/seva.jpg`,
  );
  assert.equal(
    getHeroCutoutImageUrl(`${base}s--sig--/v123/gallery/seva.jpg`),
    `${base}s--sig--/v123/gallery/seva.jpg`,
  );
  assert.equal(getHeroCutoutImageUrl("https://images.unsplash.com/photo-1"), "https://images.unsplash.com/photo-1");
  assert.equal(getHeroCutoutImageUrl("/local.jpg"), "/local.jpg");
});

test("isSafeHeroImageUrl rejects javascript and empty values", () => {
  assert.equal(isSafeHeroImageUrl("https://res.cloudinary.com/demo/image/upload/a.jpg"), true);
  assert.equal(isSafeHeroImageUrl("/uploads/a.jpg"), true);
  assert.equal(isSafeHeroImageUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHeroImageUrl("   "), false);
});
