import type { AutopaySubscription } from "@prisma/client";
import { findSubscriptionPayment, recordSubscriptionPayment } from "@/logic/autopay";
import type { QueryDb } from "@/types/logic";
import type { AutopayNotification } from "@/types/autopay";

export async function processAutopayCharge(tx: QueryDb, subscriptionId?: string, paymentId?: string): Promise<AutopayNotification | null> {
    if (!subscriptionId || !paymentId) return null;
    const subscription = await tx.autopaySubscription.findFirst({ where: { razorpaySubscriptionId: subscriptionId } });
    if (!subscription) {
        console.warn(`[Webhook] Subscription not found for razorpay ID: ${subscriptionId}`);
        return null;
    }
    if (subscription.status === "CANCELLED") {
        console.log(`[Webhook] Subscription ${subscriptionId} is CANCELLED. Charge processing ignored.`);
        return null;
    }
    const result = await updateAutopayChargeCounters(tx, subscriptionId, subscription);
    if (result.count >= 1) return prepareChargeReceipt(tx, subscription, paymentId);
    console.log(`[Webhook] Subscription ${subscriptionId} charge update skipped (count: 0)`);
    return null;
}

function updateAutopayChargeCounters(tx: QueryDb, subscriptionId: string, subscription: AutopaySubscription) {
    let days = 30;
    if (subscription.frequency === "WEEKLY") days = 7;
    return tx.autopaySubscription.updateMany({
        where: { razorpaySubscriptionId: subscriptionId, status: { in: ["ACTIVE", "PAUSED"] } },
        data: {
            paymentsMade: { increment: 1 }, totalAmountCollected: { increment: subscription.amount },
            lastPaymentDate: new Date(), nextPaymentDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
        },
    });
}

async function prepareChargeReceipt(tx: QueryDb, subscription: AutopaySubscription, paymentId: string) {
    const existing = await findSubscriptionPayment(tx, paymentId);
    if (existing) return null;
    const { receiptNumber } = await recordSubscriptionPayment(tx, { subscription, paymentId, mode: "webhook" });
    console.log(`[Webhook] Payment processed for subscription ${subscription.id}`);
    return { subscription, paymentId, receiptNumber };
}
