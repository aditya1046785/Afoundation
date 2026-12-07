import { revalidatePublicContent } from "@/lib/public-cache";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { eventSchema } from "@/lib/validations";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  const session = await auth();
  const isAdmin =
    !!session?.user && ["ADMIN", "SUPER_ADMIN"].includes(session.user.role);
  if (!event || (!event.isPublished && !isAdmin))
    return NextResponse.json(
      { success: false, error: "Event not found" },
      { status: 404 },
    );
  return NextResponse.json({ success: true, data: event });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json(
      { success: false, error: "Forbidden" },
      { status: 403 },
    );
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const validation = eventSchema.safeParse(body);
    if (!validation.success)
      return NextResponse.json(
        { success: false, error: validation.error.issues[0]?.message },
        { status: 400 },
      );
    const {
      title,
      slug,
      description,
      date,
      time,
      endDate,
      endTime,
      minimumDonation,
      venue,
      image,
      isPublished,
    } = validation.data;
    const event = await prisma.event.update({
      where: { id },
      data: {
        title,
        slug,
        description,
        date: new Date(`${date}T${time}:00+05:30`),
        time,
        endDate: new Date(`${endDate}T${endTime}:00+05:30`),
        endTime,
        minimumDonation,
        venue,
        image,
        isPublished,
      },
    });
    revalidatePublicContent();
    return NextResponse.json({ success: true, data: event });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002")
        return NextResponse.json(
          {
            success: false,
            error: "This URL slug is already used by another event.",
          },
          { status: 409 },
        );
      if (error.code === "P2025")
        return NextResponse.json(
          { success: false, error: "Event not found" },
          { status: 404 },
        );
    }
    return NextResponse.json(
      {
        success: false,
        error: "Could not update the event. Please try again.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json(
      { success: false, error: "Forbidden" },
      { status: 403 },
    );
  }
  const { id } = await params;
  if (await prisma.donation.findFirst({ where: { eventId: id }, select: { id: true } })) {
    return NextResponse.json(
      {
        success: false,
        error:
          "This event has donations. Unpublish it to preserve payment records.",
      },
      { status: 409 },
    );
  }
  await prisma.event.delete({ where: { id } });
  revalidatePublicContent();
  return NextResponse.json({ success: true, message: "Event deleted" });
}
