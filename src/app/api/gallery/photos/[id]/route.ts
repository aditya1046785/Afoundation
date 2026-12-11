import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteGalleryPhoto, isGalleryAdmin } from "@/logic/gallery";

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isGalleryAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  await deleteGalleryPhoto(id);
  return NextResponse.json({ success: true, message: "Photo deleted" });
}
