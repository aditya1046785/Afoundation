import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { eventRegistrationSchema } from "@/lib/validations";
import { eventParticipants } from "@/lib/event-participants";
import { Prisma } from "@prisma/client";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const parsed = eventRegistrationSchema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 },
      );
    const event = await prisma.event.findFirst({
      where: { id, isPublished: true, endDate: { gt: new Date() } },
    });
    if (!event)
      return NextResponse.json(
        { success: false, error: "Registration for this event is closed." },
        { status: 404 },
      );
    const email = parsed.data.email?.toLowerCase() || null;
    const phone = parsed.data.phone || null;
    // Never expose or overwrite an existing participant's private details.
    const existing = await prisma.eventRegistration.findFirst({
      where: {
        eventId: id,
        OR: [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])],
      },
    });
    if (!existing)
      await prisma.eventRegistration.create({
        data: { eventId: id, name: parsed.data.name, email, phone },
      });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      return NextResponse.json({ success: true });
    return NextResponse.json(
      {
        success: false,
        error: "Registration could not be saved. Please try again.",
      },
      { status: 500 },
    );
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role))
    return NextResponse.json(
      { success: false, error: "Forbidden" },
      { status: 403 },
    );
  const { id } = await params;
  const [registrations, donations] = await Promise.all([
    prisma.eventRegistration.findMany({
      where: { eventId: id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.donation.findMany({
      where: { eventId: id, status: "COMPLETED" },
      orderBy: { paidAt: "desc" },
      select: {
        id: true,
        donorName: true,
        donorEmail: true,
        donorPhone: true,
        amount: true,
        paidAt: true,
        createdAt: true,
      },
    }),
  ]);
  // The payment ledger is the source of truth: this also covers verified payments
  // completed after the visitor closes their tab, without a second registration write.
  return NextResponse.json(
    { success: true, data: eventParticipants(registrations, donations) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
