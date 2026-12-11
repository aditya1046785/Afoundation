import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSitemapEntries } from "../src/logic/sitemap";

test("buildSitemapEntries enforces PUBLISHED blog and visible gallery filters with encoded URLs", async () => {
  const queries: Array<Record<string, unknown>> = [];
  const blogUpdated = new Date("2026-05-01T00:00:00.000Z");
  const albumUpdated = new Date("2026-05-02T00:00:00.000Z");

  const fakeDb = {
    blogPost: {
      findMany: async (args: Record<string, unknown>) => {
        queries.push({ model: "blogPost", ...args });
        return [{ slug: "first post", updatedAt: blogUpdated }];
      },
    },
    galleryAlbum: {
      findMany: async (args: Record<string, unknown>) => {
        queries.push({ model: "galleryAlbum", ...args });
        return [{ slug: "mela-2026", updatedAt: albumUpdated }];
      },
    },
  } as unknown as Parameters<typeof buildSitemapEntries>[0];

  const entries = await buildSitemapEntries(fakeDb);

  assert.deepEqual(queries[0], {
    model: "blogPost",
    where: { status: "PUBLISHED" },
    select: { slug: true, updatedAt: true },
  });
  assert.deepEqual(queries[1], {
    model: "galleryAlbum",
    where: { isVisible: true },
    select: { slug: true, updatedAt: true },
  });

  assert.equal(entries.length, 14);
  assert.equal(entries[0].url, "https://nirashrayfoundation.in");
  assert.deepEqual(entries[12], {
    url: "https://nirashrayfoundation.in/blog/first%20post",
    lastModified: blogUpdated,
  });
  assert.deepEqual(entries[13], {
    url: "https://nirashrayfoundation.in/gallery/mela-2026",
    lastModified: albumUpdated,
  });
});
