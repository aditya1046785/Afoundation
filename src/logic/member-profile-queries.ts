import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

export async function getOwnedMember(id: string, userId: string) {
    const member = await getOwnedMemberRecord(id, userId, true);
    if (!member) return { body: { success: false, error: "Not found" }, status: 404 };
    return { body: { success: true, data: member } };
}

export async function getMemberDetail(id: string) {
    const member = await prisma.member.findUnique({
        where: { id },
        include: {
            user: { select: { id: true, name: true, email: true, phone: true, position: true, role: true, isActive: true, createdAt: true } },
            donations: { orderBy: { createdAt: "desc" } },
            certificates: { orderBy: { createdAt: "desc" } },
            idCards: { orderBy: { createdAt: "desc" } },
        },
    });

    if (!member) return { body: { success: false, error: "Member not found" }, status: 404 };
    return { body: { success: true, data: member } };
}

export function getOwnMemberProfile(userId: string) {
    return prisma.member.findFirst({
        where: { userId },
        include: {
            user: { select: { name: true, email: true, image: true, phone: true } },
            idCards: { where: { isActive: true, cardType: "MEMBER" }, take: 1 },
        },
    });
}

export function findOwnProfileId(userId: string) {
    return prisma.member.findFirst({ where: { userId }, select: { id: true } });
}

export function getOwnedMemberRecord(id: string, userId: string, includeUser = false) {
    const query: Prisma.MemberFindFirstArgs = { where: { id, userId } };
    if (includeUser) query.include = { user: { select: { name: true, email: true, phone: true } } };
    return prisma.member.findFirst(query);
}
