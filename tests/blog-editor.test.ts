import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BLOG_CATEGORIES,
  computeBlogTextStats,
  normalizeEditorLinkUrl,
  toBlogEditFormValues,
} from "../src/logic/blog-editor";

test("computeBlogTextStats strips HTML with empty string and computes word/char/reading metrics", () => {
  assert.deepEqual(computeBlogTextStats(""), { wordCount: 0, charCount: 0, readingTime: 0 });
  assert.deepEqual(computeBlogTextStats("<p>Hello <b>world</b></p>"), {
    wordCount: 2,
    charCount: 11,
    readingTime: 1,
  });
});

test("toBlogEditFormValues, normalizeEditorLinkUrl and BLOG_CATEGORIES preserve defaults", () => {
  assert.equal(BLOG_CATEGORIES.length, 10);
  assert.equal(normalizeEditorLinkUrl("example.com"), "https://example.com");
  assert.equal(normalizeEditorLinkUrl("https://example.com"), "https://example.com");

  const mapped = toBlogEditFormValues({ title: "Story", status: "PUBLISHED", slug: "story" });
  assert.deepEqual(mapped, {
    title: "Story",
    slug: "story",
    excerpt: "",
    content: "",
    featuredImage: "",
    category: "",
    tags: "",
    status: "PUBLISHED",
  });
});
