import { verifyAutopayWebhookSignature } from "@/logic/autopay-signatures";
import type { AutopayWebhookPayload, AutopayWebhookValidation } from "@/types/autopay";

export function parseAutopayWebhook(rawBody: string, signature: string): AutopayWebhookValidation {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
        console.error("RAZORPAY_WEBHOOK_SECRET is not configured");
        return { response: { body: { success: false, error: "Webhook secret not configured" }, status: 500 } };
    }
    if (!verifyAutopayWebhookSignature(rawBody, signature, secret)) {
        console.error("Invalid webhook signature");
        return { response: { body: { success: false, error: "Invalid signature" }, status: 400 } };
    }
    try {
        return { payload: JSON.parse(rawBody) as AutopayWebhookPayload };
    } catch (error) {
        console.error("Invalid JSON in webhook payload:", error);
        return { response: { body: { success: false, error: "Invalid JSON" }, status: 400 } };
    }
}
