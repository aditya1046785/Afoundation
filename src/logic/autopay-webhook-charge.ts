import { findSubscriptionPayment, recordSubscriptionPayment } from "@/logic/autopay";
import type { QueryDb } from "@/types/logic";
import type { AutopayNotification, AutopayWebhookPayload } from "@/types/autopay";

export async function processAutopayCharge(tx: QueryDb, body: AutopayWebhookPayload): Promise<AutopayNotification | null> {
    const plan = body.payload?.subscription?.entity;
    const payment = body.payload?.payment?.entity;
    if (!plan?.id || !payment?.id) throw new Error("Missing charge identity");
    const paymentId = payment.id;
    if (await findSubscriptionPayment(tx, paymentId)) return null;
    const subscription = await tx.autopaySubscription.findFirst({ where: { razorpaySubscriptionId: plan.id } });
    if (!subscription) throw new Error("Subscription unavailable");
    if (payment.currency !== "INR" || payment.amount !== Math.round(subscription.amount * 100)) {
        throw new Error("Charge mismatch");
    }
    const { receiptNumber } = await recordSubscriptionPayment(tx, { subscription, paymentId, mode: "webhook" });
    await tx.autopaySubscription.update({
        where: { id: subscription.id },
        data: {
            paymentsMade: { increment: 1 }, totalAmountCollected: { increment: subscription.amount },
            lastPaymentDate: new Date(),
        },
    });
    if (plan.charge_at) await advanceSchedule(tx, subscription.id, new Date(plan.charge_at * 1000));
    return { subscription, paymentId, receiptNumber };
}

async function advanceSchedule(tx: QueryDb, id: string, date: Date) {
    await tx.autopaySubscription.updateMany({
        where: { id, status: { in: ["ACTIVE", "PAUSED"] },
            OR: [{ nextPaymentDate: null }, { nextPaymentDate: { lt: date } }] },
        data: { nextPaymentDate: date },
    });
}
