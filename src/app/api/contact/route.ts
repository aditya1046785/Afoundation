import { getPagination } from "@/lib/api/pagination";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { contactSchema } from "@/lib/validations";
import { createContactMessage, isContactStaff, listContactMessages } from "@/logic/contact";

// POST — Submit contact form (public)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = contactSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
    }
    const message = await createContactMessage(validation.data);
    return NextResponse.json({ success: true, data: message, message: "Message sent successfully!" }, { status: 201 });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json({ success: false, error: "Failed to send message." }, { status: 500 });
  }
}

// GET — List contact messages (admin only)
export async function GET(request: NextRequest) {
  if (!isContactStaff(await auth())) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const { page, pageSize, skip } = getPagination(searchParams);
  const data = await listContactMessages({
    isRead: searchParams.get("isRead"),
    page,
    pageSize,
    skip,
  });
  return NextResponse.json({ success: true, data });
}
