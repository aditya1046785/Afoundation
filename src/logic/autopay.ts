import { allocateReceiptNumber } from "@/logic/receipts";
import type { SubscriptionPaymentInput } from "@/types/autopay";
import type { Prisma } from "@prisma/client";
import type { QueryDb, RecurringPaymentInput } from "@/types/logic";

export function findSubscriptionPayment(db: Pick<QueryDb, "donation">, razorpayPaymentId: string) {
    return db.donation.findFirst({ where: { razorpayPaymentId }, select: { id: true } });
}

// Mapping only: callback/webhook retain their different counter/deduplication order.
export function toSubscriptionDonation(input: RecurringPaymentInput): Prisma.DonationUncheckedCreateInput {
    const { subscription: sub, paymentId, receiptNumber, paidAt, mode } = input;
    let purpose = sub.purpose || "Autopay Recurring Donation";
    let notes = `Autopay subscription #${sub.id}`;
    if (mode === "webhook") {
        purpose = sub.purpose || `Autopay ${sub.frequency.toLowerCase()} donation`;
        notes = `Autopay subscription #${sub.id} - Payment #${sub.paymentsMade + 1}`;
    }
    return {
        amount: sub.amount, currency: "INR", source: "ONLINE",
        donorName: sub.donorName, donorEmail: sub.donorEmail,
        donorPhone: sub.donorPhone, donorPAN: sub.donorPAN,
        wants80G: sub.wants80G ?? Boolean(sub.donorPAN), purpose, message: sub.message,
        memberId: sub.memberId, referrerMemberId: sub.referrerMemberId,
        referralCodeUsed: sub.referralCodeUsed, razorpayPaymentId: paymentId,
        status: "COMPLETED", paidAt, receiptNumber, notes,
    };
}

export async function recordSubscriptionPayment(db: QueryDb, input: SubscriptionPaymentInput) {
    const receiptNumber = await allocateReceiptNumber(db, { checkCollisions: false });
    const donation = await db.donation.create({
        data: toSubscriptionDonation({ ...input, receiptNumber, paidAt: new Date() }),
    });
    return { donation, receiptNumber };
}
