import { countMembersByApproval } from "./members";
import prisma from "@/lib/prisma";

/** Fresh dashboard data; no cross-user or process-local cache. */
export async function getDashboardStats(db = prisma) {
    const [totalMembers, pendingApprovals, totalDonationAmount, totalCertificates,
        unreadMessages, upcomingEvents, recentMembers, recentDonations,
        membersByType, donationsByMonth] = await readDashboard(db);

    return {
        stats: {
            totalMembers,
            pendingApprovals,
            totalDonations: totalDonationAmount._count,
            totalDonationAmount: totalDonationAmount._sum.amount || 0,
            totalCertificates,
            unreadMessages,
            upcomingEvents,
        },
        recentMembers,
        recentDonations,
        membersByType,
        donationsByMonth,
    };
}

function readDashboard(db: typeof prisma) {
    return Promise.all([
        countMembersByApproval(db, true),
        countMembersByApproval(db, false),
        db.donation.aggregate({ where: { status: "COMPLETED" }, _sum: { amount: true }, _count: true }),
        db.certificate.count(),
        db.contactMessage.count({ where: { isRead: false } }),
        db.event.count({ where: { date: { gte: new Date() }, isPublished: true } }),
        db.member.findMany({
            take: 5, orderBy: { createdAt: "desc" },
            include: { user: { select: { name: true, email: true } } },
        }),
        db.donation.findMany({
            take: 5,
            where: { status: "COMPLETED" },
            orderBy: { paidAt: "desc" },
        }),
        db.member.groupBy({
            by: ["membershipType"], _count: { id: true },
        }),
        db.$queryRaw`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', "paidAt"), 'Mon YYYY') as month,
        SUM(amount)::float as total,
        COUNT(*)::int as count
      FROM "Donation"
      WHERE status = 'COMPLETED'
        AND "paidAt" >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', "paidAt")
      ORDER BY DATE_TRUNC('month', "paidAt") ASC
    `,
    ]);
}
