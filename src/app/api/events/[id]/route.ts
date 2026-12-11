import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { eventSchema } from "@/lib/validations";
import { deleteEventIfUnfunded, getVisibleEvent, updateEvent } from "@/logic/event-records";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const { id } = await params;
  const session = await auth();
  const isAdmin = !!session?.user && ["ADMIN", "SUPER_ADMIN"].includes(session.user.role);
  const event = await getVisibleEvent(id, isAdmin);
  if (!event) return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: event });
}

export async function PUT(request: NextRequest, { params }: Context) {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const validation = eventSchema.safeParse(await request.json());
    if (!validation.success) {
      return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
    }
    const event = await updateEvent(id, validation.data);
    return NextResponse.json({ success: true, data: event });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return NextResponse.json({ success: false,
        error: "This URL slug is already used by another event." }, { status: 409 });
      if (error.code === "P2025") return NextResponse.json({ success: false,
        error: "Event not found" }, { status: 404 });
    }
    return NextResponse.json({ success: false,
      error: "Could not update the event. Please try again." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const deleted = await deleteEventIfUnfunded(id);
  if (!deleted) return NextResponse.json({ success: false,
    error: "This event has donations. Unpublish it to preserve payment records." }, { status: 409 });
  return NextResponse.json({ success: true, message: "Event deleted" });
}
