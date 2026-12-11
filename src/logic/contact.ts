import type { Prisma } from "@prisma/client";
import type { ContactInput } from "@/lib/validations";
import prisma from "@/lib/prisma";

type SessionLike = { user?: { role: string } | null } | null;

export function isContactStaff(session: SessionLike): boolean {
  return Boolean(session?.user && ["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(session.user.role));
}

export async function createContactMessage(input: ContactInput) {
  return prisma.contactMessage.create({ data: input });
}

export async function listContactMessages(input: {
  isRead: string | null;
  page: number;
  pageSize: number;
  skip: number;
}) {
  const where: Prisma.ContactMessageWhereInput = {};
  if (input.isRead !== null && input.isRead !== undefined && input.isRead !== "") {
    where.isRead = input.isRead === "true";
  }
  const [messages, total] = await Promise.all([
    prisma.contactMessage.findMany({
      where,
      skip: input.skip,
      take: input.pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactMessage.count({ where }),
  ]);
  return {
    messages,
    total,
    page: input.page,
    pageSize: input.pageSize,
    totalPages: Math.ceil(total / input.pageSize),
  };
}
