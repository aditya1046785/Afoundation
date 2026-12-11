import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { albumSchema } from "@/lib/validations";
import { createGalleryAlbum, isGalleryAdmin, listGalleryAlbums } from "@/logic/gallery";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const albums = await listGalleryAlbums(searchParams.get("admin") === "true");
  return NextResponse.json({ success: true, data: albums });
}

export async function POST(request: NextRequest) {
  if (!isGalleryAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const validation = albumSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
  }
  const result = await createGalleryAlbum(validation.data);
  return NextResponse.json(result.body, { status: result.status });
}
