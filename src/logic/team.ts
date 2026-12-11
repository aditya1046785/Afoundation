import type { Prisma } from "@prisma/client";
import { revalidatePublicContent } from "@/lib/public-cache";
import type { TeamMemberInput } from "@/lib/validations";
import prisma from "@/lib/prisma";

type SessionLike = { user?: { role: string } | null } | null;

export function isTeamAdmin(session: SessionLike): boolean {
  return Boolean(session?.user && ["SUPER_ADMIN", "ADMIN"].includes(session.user.role));
}

export async function listTeamMembers(input: { adminMode: boolean; category?: string }) {
  const where: Prisma.TeamMemberWhereInput = {};
  if (!input.adminMode) {
    where.isVisible = true;
  }
  if (input.category) {
    where.category = input.category as Prisma.TeamMemberWhereInput["category"];
  }
  return prisma.teamMember.findMany({
    where,
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function createTeamMember(input: TeamMemberInput) {
  const member = await prisma.teamMember.create({ data: input });
  revalidatePublicContent();
  return member;
}

export async function updateTeamMember(id: string, input: TeamMemberInput) {
  const member = await prisma.teamMember.update({ where: { id }, data: input });
  revalidatePublicContent();
  return member;
}

export async function deleteTeamMember(id: string) {
  await prisma.teamMember.delete({ where: { id } });
  revalidatePublicContent();
}

/** Validate local root-relative or http(s) team portrait URLs. */
export function getSafeTeamImageSrc(src: string | null): string | null {
  if (!src) return null;
  const value = src.trim();
  if (!value) return null;
  if (value.startsWith("/")) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return value;
    return null;
  } catch {
    return null;
  }
}

/** Load visible team members ordered by displayOrder with sanitized photo URLs. */
export async function getPublicTeamPageData() {
  const members = await prisma.teamMember.findMany({
    where: { isVisible: true },
    orderBy: [{ displayOrder: "asc" }],
  });
  const categories = [...new Set(members.map((m) => m.category))];
  const membersWithSafePhoto = members.map((member) => ({
    ...member,
    safePhoto: getSafeTeamImageSrc(member.photo),
  }));
  return { categories, membersWithSafePhoto };
}
