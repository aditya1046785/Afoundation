import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildNewAlbumPayload,
  EMPTY_TEAM_FORM,
  galleryUploadSchema,
} from "../src/logic/gallery-team-forms";

test("galleryUploadSchema, buildNewAlbumPayload and EMPTY_TEAM_FORM preserve defaults", () => {
  assert.equal(galleryUploadSchema.safeParse({ mode: "select", albumId: "" }).success, false);
  assert.equal(galleryUploadSchema.safeParse({ mode: "select", albumId: "a1" }).success, true);
  assert.equal(galleryUploadSchema.safeParse({ mode: "create", newAlbumTitle: "ab" }).success, false);
  assert.equal(galleryUploadSchema.safeParse({ mode: "create", newAlbumTitle: "Food Drive" }).success, true);

  assert.deepEqual(buildNewAlbumPayload("Food Drive 2026"), {
    title: "Food Drive 2026",
    slug: "food-drive-2026",
    coverImage: "",
    isFeatured: false,
    isVisible: true,
  });

  assert.equal(EMPTY_TEAM_FORM.category, "Core Team");
  assert.equal(EMPTY_TEAM_FORM.displayOrder, 0);
});
