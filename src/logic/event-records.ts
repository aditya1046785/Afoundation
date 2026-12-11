import type { EventInput } from "@/lib/validations";
import { revalidatePublicContent } from "@/lib/public-cache";
import prisma from "@/lib/prisma";

function eventData(input: EventInput) {
  return {
    ...input,
    date: new Date(`${input.date}T${input.time}:00+05:30`),
    endDate: new Date(`${input.endDate}T${input.endTime}:00+05:30`),
  };
}

export async function listEvents(input: {
  published: string | null;
  active: boolean;
  isAdmin: boolean;
  skip: number;
  page: number;
  pageSize: number;
}) {
  const where: { isPublished?: boolean; endDate?: { gt: Date } } = {};
  if (input.published !== null && input.published !== "") {
    where.isPublished = input.published === "true";
  }
  if (!input.isAdmin) where.isPublished = true;
  if (input.active) {
    where.isPublished = true;
    where.endDate = { gt: new Date() };
  }
  const [events, total] = await Promise.all([
    prisma.event.findMany({ where, skip: input.skip, take: input.pageSize,
      orderBy: { date: input.active ? "asc" : "desc" } }),
    prisma.event.count({ where }),
  ]);
  return { events, total, page: input.page, pageSize: input.pageSize,
    totalPages: Math.ceil(total / input.pageSize) };
}

export async function getVisibleEvent(id: string, isAdmin: boolean) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || (!event.isPublished && !isAdmin)) return null;
  return event;
}

export async function createEvent(input: EventInput) {
  const existing = await prisma.event.findUnique({ where: { slug: input.slug }, select: { id: true } });
  if (existing) return null;
  const event = await prisma.event.create({ data: eventData(input) });
  revalidatePublicContent();
  return event;
}

export async function updateEvent(id: string, input: EventInput) {
  const event = await prisma.event.update({ where: { id }, data: eventData(input) });
  revalidatePublicContent();
  return event;
}

export async function deleteEventIfUnfunded(id: string) {
  const donation = await prisma.donation.findFirst({ where: { eventId: id }, select: { id: true } });
  if (donation) return false;
  await prisma.event.delete({ where: { id } });
  revalidatePublicContent();
  return true;
}
