import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { blogPostSchema } from "@/lib/validations";
import {
  deleteBlogPost,
  getBlogPostAndIncrementViews,
  isBlogAdmin,
  updateBlogPost,
} from "@/logic/blog";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getBlogPostAndIncrementViews(id);
  if (!post) {
    return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: post });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isBlogAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await request.json();
  const validation = blogPostSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
  }
  const post = await updateBlogPost(id, validation.data);
  if (!post) {
    return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: post });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isBlogAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  await deleteBlogPost(id);
  return NextResponse.json({ success: true, message: "Post deleted" });
}
