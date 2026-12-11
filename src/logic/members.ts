import type { Prisma } from "@prisma/client";
import type { EmailOptions, QueryDb } from "@/types/logic";

export function findMemberByEmail<T extends Prisma.MemberFindFirstArgs>(
    db: Pick<QueryDb, "member">, email: string,
    options: EmailOptions, query: T & Prisma.SelectSubset<T, Prisma.MemberFindFirstArgs>,
) {
    if (options.normalize) email = email.trim().toLowerCase();
    return db.member.findFirst<T>({ ...(query as T), where: { user: { email } } } as Prisma.SelectSubset<T, Prisma.MemberFindFirstArgs>);
}

export function getMemberForUser<T extends Prisma.MemberFindUniqueArgs>(
    db: Pick<QueryDb, "member">, userId: string,
    query: T & Prisma.SelectSubset<T, Prisma.MemberFindUniqueArgs>,
) {
    return db.member.findUnique<T>({ ...(query as T), where: { userId } } as Prisma.SelectSubset<T, Prisma.MemberFindUniqueArgs>);
}

export function countMembersByApproval(db: Pick<QueryDb, "member">, isApproved: boolean) {
    return db.member.count({ where: { isApproved } });
}

export function getMemberIdentity<T extends Prisma.MemberFindUniqueArgs>(
    db: Pick<QueryDb, "member">, id: string,
    query: T & Prisma.SelectSubset<T, Prisma.MemberFindUniqueArgs>,
) {
    return db.member.findUnique<T>({ ...(query as T), where: { id } } as Prisma.SelectSubset<T, Prisma.MemberFindUniqueArgs>);
}
