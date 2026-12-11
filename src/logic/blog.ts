import { cache } from "react";
import type { BlogPostInput } from "@/lib/validations";
import prisma from "@/lib/prisma";

type SessionLike = { user?: { id: string; role: string } | null } | null;

const BLOG_LIST_SELECT = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  featuredImage: true,
  category: true,
  tags: true,
  status: true,
  publishedAt: true,
  views: true,
  createdAt: true,
  authorId: true,
} as const;

export function isBlogAdmin(session: SessionLike): boolean {
  return Boolean(session?.user && ["SUPER_ADMIN", "ADMIN"].includes(session.user.role));
}

export async function listBlogPosts(input: {
  adminMode: boolean;
  status: string;
  category: string;
  page: number;
  pageSize: number;
  skip: number;
}) {
  const where: Record<string, unknown> = {};
  if (!input.adminMode) {
    where.status = "PUBLISHED";
  } else if (input.status) {
    where.status = input.status;
  }
  if (input.category) {
    where.category = input.category;
  }
  const [posts, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      select: BLOG_LIST_SELECT,
      skip: input.skip,
      take: input.pageSize,
      orderBy: { publishedAt: "desc" },
    }),
    prisma.blogPost.count({ where }),
  ]);
  return {
    posts,
    total,
    page: input.page,
    pageSize: input.pageSize,
    totalPages: Math.ceil(total / input.pageSize),
  };
}

export async function createBlogPost(input: BlogPostInput, authorId: string) {
  const existing = await prisma.blogPost.findUnique({ where: { slug: input.slug }, select: { id: true } });
  if (existing) {
    return { status: 400, body: { success: false, error: "Slug already exists" } };
  }
  let publishedAt: Date | null = null;
  if (input.status === "PUBLISHED") {
    publishedAt = new Date();
  }
  const post = await prisma.blogPost.create({
    data: { ...input, authorId, publishedAt },
  });
  return { status: 201, body: { success: true, data: post } };
}

export async function getBlogPostAndIncrementViews(id: string) {
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) return null;
  // Increment view count after reading so the pre-increment post is returned.
  await prisma.blogPost.update({ where: { id }, data: { views: { increment: 1 } } });
  return post;
}

export async function updateBlogPost(id: string, input: BlogPostInput) {
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) return null;
  let publishedAt = existing.publishedAt;
  if (input.status === "PUBLISHED" && !existing.publishedAt) {
    publishedAt = new Date();
  }
  return prisma.blogPost.update({
    where: { id },
    data: { ...input, publishedAt },
  });
}

export async function deleteBlogPost(id: string) {
  await prisma.blogPost.delete({ where: { id } });
}

/** Request-cached published blog post lookup by slug with author projection. */
export const getPublishedBlogPostBySlug = cache((slug: string) =>
  prisma.blogPost.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: { author: { select: { name: true, image: true } } },
  }),
);

/** Best-effort post-response view count increment for a published blog post. */
export async function recordBlogPostView(id: string) {
  try {
    await prisma.blogPost.update({ where: { id }, data: { views: { increment: 1 } } });
  } catch (error) {
    console.error("Failed to record blog view:", error);
  }
}
