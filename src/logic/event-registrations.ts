import prisma from "@/lib/prisma";
import { eventParticipants } from "@/lib/event-participants";
import { findOpenEvent } from "@/logic/events";
import type { z } from "zod";
import type { eventRegistrationSchema } from "@/lib/validations";

type RegistrationInput = z.infer<typeof eventRegistrationSchema>;

export async function registerForEvent(id: string, input: RegistrationInput) {
  const event = await findOpenEvent(prisma, id);
  if (!event) return false;
  const email = input.email?.toLowerCase() || null;
  const phone = input.phone || null;
  const existing = await prisma.eventRegistration.findFirst({
    where: { eventId: id, OR: [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])] },
  });
  if (!existing) {
    await prisma.eventRegistration.create({ data: { eventId: id, name: input.name, email, phone } });
  }
  return true;
}

export async function getEventParticipants(id: string) {
  const [registrations, donations] = await Promise.all([
    prisma.eventRegistration.findMany({ where: { eventId: id }, orderBy: { createdAt: "desc" } }),
    prisma.donation.findMany({ where: { eventId: id, status: "COMPLETED" },
      orderBy: { paidAt: "desc" },
      select: { id: true, donorName: true, donorEmail: true, donorPhone: true,
        amount: true, paidAt: true, createdAt: true } }),
  ]);
  return eventParticipants(registrations, donations);
}
