import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteAnnouncement, isAnnouncementAdmin, updateAnnouncement } from "@/logic/announcements";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAnnouncementAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await request.json();
  const announcement = await updateAnnouncement(id, body);
  return NextResponse.json({ success: true, data: announcement });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAnnouncementAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  await deleteAnnouncement(id);
  return NextResponse.json({ success: true, message: "Announcement deleted" });
}
