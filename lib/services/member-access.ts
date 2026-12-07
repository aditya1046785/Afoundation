import prisma from "@/lib/prisma";

/** Always read current approval; never cache authorization across requests. */
export async function getApprovedMember(userId: string, db = prisma) {
    const member = await db.member.findUnique({
        where: { userId },
        select: { id: true, isApproved: true },
    });
    return member?.isApproved ? member : null;
}
