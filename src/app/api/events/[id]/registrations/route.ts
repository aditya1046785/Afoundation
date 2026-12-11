import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { eventRegistrationSchema } from "@/lib/validations";
import { getEventParticipants, registerForEvent } from "@/logic/event-registrations";
import { Prisma } from "@prisma/client";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  const { id } = await params;
  try {
    const parsed = eventRegistrationSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ success: false,
      error: parsed.error.issues[0].message }, { status: 400 });
    const registered = await registerForEvent(id, parsed.data);
    if (!registered) return NextResponse.json({ success: false,
      error: "Registration for this event is closed." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ success: false,
      error: "Registration could not be saved. Please try again." }, { status: 500 });
  }
}

export async function GET(_request: NextRequest, { params }: Context) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const data = await getEventParticipants(id);
  return NextResponse.json({ success: true, data }, { headers: { "Cache-Control": "no-store" } });
}
