import { countMembersByApproval } from "./members";
import prisma from "@/lib/prisma";

export async function getPublicDonationSummary(db = prisma) {
    const [recentDonations, totals, approvedMembers] = await Promise.all([
        db.donation.findMany({
            where: { status: "COMPLETED" },
            orderBy: { paidAt: "desc" },
            take: 12,
            select: {
                id: true, donorName: true, amount: true,
                message: true, purpose: true, paidAt: true,
            },
        }),
        // Count in PostgreSQL instead of allocating one JS object per supporter.
        // donorEmail is non-nullable, so DISTINCT preserves the previous groupBy count.
        db.$queryRaw<Array<{ totalRaised: number; uniqueSupporters: bigint }>>`
            SELECT COALESCE(SUM(amount), 0)::double precision AS "totalRaised",
                   COUNT(DISTINCT "donorEmail") AS "uniqueSupporters"
            FROM "Donation"
            WHERE status = 'COMPLETED'
        `,
        countMembersByApproval(db, true),
    ]);

    return {
        recentDonations,
        totalRaised: totals[0].totalRaised,
        uniqueSupporters: Number(totals[0].uniqueSupporters),
        approvedMembers,
    };
}
