import { getMemberForUser } from "./members";
import prisma from "@/lib/prisma";

/** Always read current approval; never cache authorization across requests. */
export async function getApprovedMember(userId: string, db = prisma) {
    const member = await getMemberForUser(db, userId, {
        where: { userId },
        select: { id: true, isApproved: true },
    });
    if (member?.isApproved) return member;
    return null;
}
