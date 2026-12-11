import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { announcementSchema } from "@/lib/validations";
import { createAnnouncement, isAnnouncementAdmin, listAnnouncements } from "@/logic/announcements";

// GET — Get active announcements (public or admin)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const adminMode = searchParams.get("admin") === "true";
  const announcements = await listAnnouncements(adminMode);
  return NextResponse.json({ success: true, data: announcements });
}

// POST — Create announcement (admin only)
export async function POST(request: NextRequest) {
  if (!isAnnouncementAdmin(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const validation = announcementSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
  }
  const announcement = await createAnnouncement(validation.data);
  return NextResponse.json({ success: true, data: announcement }, { status: 201 });
}
