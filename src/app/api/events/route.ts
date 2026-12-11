import { getPagination } from "@/lib/api/pagination";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { eventSchema } from "@/lib/validations";
import { createEvent, listEvents } from "@/logic/event-records";

export async function GET(request: NextRequest) {
  const searchParams = new URL(request.url).searchParams;
  const { page, pageSize, skip } = getPagination(searchParams, 12);
  const session = await auth();
  const isAdmin = !!session?.user && ["ADMIN", "SUPER_ADMIN"].includes(session.user.role);
  const data = await listEvents({ page, pageSize, skip, isAdmin,
    published: searchParams.get("published"), active: searchParams.get("active") === "true" });
  return NextResponse.json({ success: true, data });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  try {
    const validation = eventSchema.safeParse(await request.json());
    if (!validation.success) {
      return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
    }
    const event = await createEvent(validation.data);
    if (!event) {
      return NextResponse.json({ success: false, error: "Slug already exists" }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: event }, { status: 201 });
  } catch (error) {
    console.error("Create event error:", error);
    return NextResponse.json({ success: false, error: "Failed to create event." }, { status: 500 });
  }
}
