import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createGalleryPhoto, isGalleryAdmin, listGalleryPhotos } from "@/logic/gallery";

export async function POST(request: NextRequest) {
  if (!isGalleryAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const { albumId, imageUrl, caption, displayOrder } = body;
  if (!albumId || !imageUrl) {
    return NextResponse.json({ success: false, error: "albumId and imageUrl required" }, { status: 400 });
  }
  const photo = await createGalleryPhoto({ albumId, imageUrl, caption, displayOrder });
  return NextResponse.json({ success: true, data: photo }, { status: 201 });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const albumId = searchParams.get("albumId") || "";
  if (!albumId) {
    return NextResponse.json({ success: false, error: "albumId required" }, { status: 400 });
  }
  const photos = await listGalleryPhotos(albumId);
  return NextResponse.json({ success: true, data: photos });
}
