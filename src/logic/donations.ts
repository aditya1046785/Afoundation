import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getApprovedMember } from "@/lib/services/member-access";
import type { DonationListInput, DonationResult } from "@/types/donations";

export type BenefitFilter = "all" | "yes" | "no" | "unspecified";

export async function listDonations(input: DonationListInput): Promise<DonationResult> {
    const where: Record<string, unknown> = {};
    if (input.role === "MEMBER") {
        const member = await getApprovedMember(input.userId);
        if (!member) return { body: { success: false, error: "Forbidden: Account is not approved" }, status: 403 };
        where.memberId = member.id;
    } else if (!["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(input.role)) {
        return { body: { success: false, error: "Forbidden" }, status: 403 };
    }
    if (input.search) {
        where.OR = [
            { donorName: { contains: input.search, mode: "insensitive" } },
            { donorEmail: { contains: input.search, mode: "insensitive" } },
            { receiptNumber: { contains: input.search, mode: "insensitive" } },
        ];
    }
    if (input.status) where.status = input.status;
    const [donations, total] = await Promise.all([
        prisma.donation.findMany({ where, skip: input.skip, take: input.pageSize, orderBy: { createdAt: "desc" } }),
        prisma.donation.count({ where }),
    ]);
    return { body: {
        success: true,
        data: { donations, total, page: input.page, pageSize: input.pageSize, totalPages: Math.ceil(total / input.pageSize) },
    } };
}

export function resolveBenefitFilter(benefit?: string): { filter: BenefitFilter; where: Prisma.DonationWhereInput } {
    if (benefit === "yes") return { filter: "yes", where: { wants80G: true } };
    if (benefit === "no") return { filter: "no", where: { wants80G: false } };
    if (benefit === "unspecified") return { filter: "unspecified", where: { wants80G: null } };
    return { filter: "all", where: {} };
}

/** Query paginated admin donation ledger with 80G preference counts and completed totals. */
export async function getAdminDonationsLedger(input: { benefit?: string; page?: string }) {
    const { filter, where } = resolveBenefitFilter(input.benefit);
    const pageSize = 50;
    const [totalAgg, completedCount, totalRecords, yesCount, noCount, unspecifiedCount, filteredCount] = await Promise.all([
        prisma.donation.aggregate({ where: { status: "COMPLETED" }, _sum: { amount: true } }),
        prisma.donation.count({ where: { status: "COMPLETED" } }),
        prisma.donation.count(),
        prisma.donation.count({ where: { wants80G: true } }),
        prisma.donation.count({ where: { wants80G: false } }),
        prisma.donation.count({ where: { wants80G: null } }),
        prisma.donation.count({ where }),
    ]);

    const totalAmount = totalAgg._sum.amount || 0;
    const totalPages = Math.max(1, Math.ceil(filteredCount / pageSize));
    const requestedPage = Number(input.page);
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
    const donations = await prisma.donation.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
    });

    return {
        filter,
        page,
        totalPages,
        totalAmount,
        completedCount,
        totalRecords,
        yesCount,
        noCount,
        unspecifiedCount,
        donations,
    };
}
