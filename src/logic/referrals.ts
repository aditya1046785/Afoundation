import type { Prisma } from "@prisma/client";
import type { QueryDb } from "@/types/logic";

// Invalid-code responses and self-referral policy remain with the caller.
export function resolveReferral<T extends Prisma.MemberFindUniqueArgs>(
    db: Pick<QueryDb, "member">, code: string,
    query: T & Prisma.SelectSubset<T, Prisma.MemberFindUniqueArgs>,
) {
    return db.member.findUnique<T>({ ...(query as T), where: { memberId: code } } as Prisma.SelectSubset<T, Prisma.MemberFindUniqueArgs>);
}
