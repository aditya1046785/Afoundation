import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteGalleryAlbum, isGalleryAdmin, updateGalleryAlbum } from "@/logic/gallery";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isGalleryAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await request.json();
  const album = await updateGalleryAlbum(id, body);
  return NextResponse.json({ success: true, data: album });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isGalleryAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  await deleteGalleryAlbum(id);
  return NextResponse.json({ success: true, message: "Album deleted" });
}
