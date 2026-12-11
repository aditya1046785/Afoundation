import prisma from "@/lib/prisma";
import { getPagination } from "@/lib/api/pagination";

function memberFilter(params: URLSearchParams) {
    const search = params.get("search") || "";
    const membershipType = params.get("membershipType") || "";
    const isApproved = params.get("isApproved");
    const isActive = params.get("isActive");
    const where: Record<string, unknown> = {};
    if (search) {
        where.OR = [
            { user: { name: { contains: search, mode: "insensitive" } } },
            { user: { email: { contains: search, mode: "insensitive" } } },
            { memberId: { contains: search, mode: "insensitive" } },
        ];
    }
    if (membershipType) where.membershipType = membershipType;
    if (isApproved !== null && isApproved !== undefined && isApproved !== "") where.isApproved = isApproved === "true";
    if (isActive !== null && isActive !== undefined && isActive !== "") where.user = { isActive: isActive === "true" };
    return where;
}

export async function listMembers(params: URLSearchParams) {
    const { page, pageSize, skip } = getPagination(params);
    const where = memberFilter(params);
    const [members, total] = await Promise.all([
        prisma.member.findMany({
            where, include: { user: { select: { id: true, name: true, email: true, phone: true, position: true, role: true, isActive: true } } },
            skip, take: pageSize, orderBy: { createdAt: "desc" },
        }),
        prisma.member.count({ where }),
    ]);
    return { members, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}
