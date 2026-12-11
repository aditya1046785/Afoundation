import prisma from "@/lib/prisma";
import { getReceiptByNumber } from "@/logic/receipts";

const person = { select: { memberId: true, user: { select: { name: true, email: true } } } } as const;

export async function getReceiptDetail(receiptNumber: string) {
    const donation = await getReceiptByNumber(prisma, receiptNumber, {
        where: { receiptNumber }, include: { member: person, referrerMember: person },
    });
    if (!donation) return null;
    const reference = donation.paymentReference || donation.razorpayPaymentId || donation.razorpayOrderId || null;
    return {
        id: donation.id, receiptNumber: donation.receiptNumber, amount: donation.amount,
        currency: donation.currency, donorName: donation.donorName, donorEmail: donation.donorEmail,
        donorPhone: donation.donorPhone, donorPAN: donation.donorPAN, wants80G: donation.wants80G,
        source: donation.source, paymentMode: donation.paymentMode, paymentReference: reference,
        transactionId: reference, status: donation.status, purpose: donation.purpose, notes: null,
        paidAt: donation.paidAt, receiptIssuedAt: donation.paidAt, receivedBy: null,
        referralCodeUsed: donation.referrerMember?.memberId || null,
        isReferral: Boolean(donation.referrerMemberId), member: donation.member,
        referral: donation.referrerMember ? { memberId: donation.referrerMember.memberId,
            name: donation.referrerMember.user?.name || null,
            email: donation.referrerMember.user?.email || null } : null,
    };
}
