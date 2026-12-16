import prisma from "@/lib/prisma";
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
    // Checkout authenticates the authorization. Only subscription.charged posts funds.
    return { body: { success: true, data: { subscriptionId, status: subscription.status } } };
}
