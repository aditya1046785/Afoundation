import type { AnnouncementType } from "@prisma/client";
import type { AnnouncementInput } from "@/lib/validations";
import prisma from "@/lib/prisma";

type SessionLike = { user?: { role: string } | null } | null;

export type AnnouncementUpdateInput = {
  message?: string;
  linkText?: string | null;
  linkUrl?: string | null;
  type?: AnnouncementType;
  isActive?: boolean;
  startDate?: string;
  endDate?: string | null;
};

export function isAnnouncementAdmin(session: SessionLike): boolean {
  return Boolean(session?.user && ["SUPER_ADMIN", "ADMIN"].includes(session.user.role));
}

export async function listAnnouncements(adminMode: boolean) {
  const now = new Date();
  const where: Record<string, unknown> = {};
  if (!adminMode) {
    where.isActive = true;
    where.startDate = { lte: now };
    where.OR = [{ endDate: null }, { endDate: { gte: now } }];
  }
  return prisma.announcement.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export function toWriteData(
  input: AnnouncementInput | AnnouncementUpdateInput,
  options: { mode: "create" | "update" },
) {
  let startDate: Date | undefined;
  if (options.mode === "create") {
    startDate = new Date((input as AnnouncementInput).startDate);
  } else if (input.startDate) {
    startDate = new Date(input.startDate);
  }
  return {
    message: input.message,
    linkText: input.linkText,
    linkUrl: input.linkUrl,
    type: input.type,
    isActive: input.isActive,
    startDate,
    endDate: input.endDate ? new Date(input.endDate) : null,
  };
}

export async function createAnnouncement(input: AnnouncementInput) {
  const data = toWriteData(input, { mode: "create" });
  return prisma.announcement.create({
    data: { ...data, message: input.message, startDate: data.startDate! },
  });
}

export async function updateAnnouncement(id: string, input: AnnouncementUpdateInput) {
  return prisma.announcement.update({
    where: { id },
    data: toWriteData(input, { mode: "update" }),
  });
}

export async function deleteAnnouncement(id: string) {
  await prisma.announcement.delete({ where: { id } });
}
