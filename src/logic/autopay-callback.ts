import type { AutopaySubscription } from "@prisma/client";
import prisma from "@/lib/prisma";
import { findSubscriptionPayment, recordSubscriptionPayment } from "@/logic/autopay";
import { verifyAutopaySignature } from "@/logic/autopay-signatures";
import type { AutopayCallbackInput, AutopayResult } from "@/types/autopay";

export async function verifyAutopayCallback(input: AutopayCallbackInput): Promise<AutopayResult> {
    const { subscriptionId, razorpayPaymentId, razorpaySignature } = input;
    const subscription = await prisma.autopaySubscription.findUnique({ where: { id: subscriptionId } });
    if (!subscription) return { body: { success: false, error: "Subscription not found" }, status: 404 };
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret || !subscription.razorpaySubscriptionId) {
        console.error("Missing Razorpay subscription verification configuration");
        return { body: { success: false, error: "Could not verify subscription" }, status: 500 };
    }
    if (!verifyAutopaySignature(razorpayPaymentId, subscription.razorpaySubscriptionId, razorpaySignature, secret)) {
        return { body: { success: false, error: "Invalid payment signature" }, status: 400 };
    }
    const existing = await findSubscriptionPayment(prisma, razorpayPaymentId);
    if (existing) return { body: { success: true, data: { subscriptionId, status: subscription.status } } };
    const updated = await activateAutopayPayment(subscriptionId, subscription);
    console.log("Subscription verified and updated:", updated);
    const { donation } = await recordSubscriptionPayment(prisma, { subscription, paymentId: razorpayPaymentId, mode: "callback" });
    console.log("Donation record created for autopay:", donation);
    return { body: { success: true, data: {
        subscriptionId: updated.id, status: updated.status, message: "Subscription activated successfully",
    } } };
}

function activateAutopayPayment(subscriptionId: string, subscription: AutopaySubscription) {
    return prisma.autopaySubscription.update({
        where: { id: subscriptionId },
        data: {
            status: "ACTIVE", paymentsMade: { increment: 1 }, lastPaymentDate: new Date(),
            totalAmountCollected: { increment: subscription.amount },
        },
    });
}
