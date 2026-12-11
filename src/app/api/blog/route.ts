import { getPagination } from "@/lib/api/pagination";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { blogPostSchema } from "@/lib/validations";
import { createBlogPost, isBlogAdmin, listBlogPosts } from "@/logic/blog";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const { page, pageSize, skip } = getPagination(searchParams);
  const data = await listBlogPosts({
    adminMode: searchParams.get("admin") === "true",
    status: searchParams.get("status") || "",
    category: searchParams.get("category") || "",
    page,
    pageSize,
    skip,
  });
  return NextResponse.json({ success: true, data });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!isBlogAdmin(session)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const validation = blogPostSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
  }
  const result = await createBlogPost(validation.data, session!.user.id);
  return NextResponse.json(result.body, { status: result.status });
}
