import prisma from "@/lib/prisma";
import { confirmPartnerPayment } from "@/lib/partner-payments";
import { parseAutopayWebhook } from "@/logic/autopay-webhook-input";
import { dispatchAutopayEvent } from "@/logic/autopay-webhook-events";
import type { AutopayNotification, AutopayResult, AutopayWebhookPayload } from "@/types/autopay";

export async function handleAutopayWebhook(rawBody: string, signature: string, eventHeader: string | null): Promise<AutopayResult> {
    const parsed = parseAutopayWebhook(rawBody, signature);
    if (parsed.response) return parsed.response;
    const body = parsed.payload;
    if (body.event === "payment.captured" && body.payload?.payment?.entity?.id) {
        await confirmPartnerPayment(body.payload.payment.entity.id);
    }
    const eventId = eventHeader || body?.event_id;
    console.log(`[Webhook] Processing event: ${body?.event} (Event ID: ${eventId})`);
    if (eventId) {
        const existing = await prisma.webhookEvent.findUnique({ where: { eventId }, select: { id: true } });
        if (existing) {
            console.log(`[Webhook] Duplicate event already processed: ${eventId}`);
            return duplicateEventResult();
        }
    }
    return commitAutopayEvent(body, eventId);
}

async function commitAutopayEvent(body: AutopayWebhookPayload, eventId?: string): Promise<AutopayResult> {
    try {
        const notification = await prisma.$transaction(async (tx) => {
            if (eventId) await tx.webhookEvent.create({ data: { eventId, type: body.event || "unknown" } });
            return dispatchAutopayEvent(tx, body);
        });
        if (notification) await sendAutopayReceipt(notification);
        return { body: { success: true } };
    } catch (error) {
        const detail = error as { code?: string; message?: string };
        if (detail?.code === "P2002" || detail?.message?.includes("Unique constraint failed") || detail?.message?.includes("P2002")) {
            console.log(`[Webhook] Duplicate eventId ignored via P2002: ${eventId}`);
            return duplicateEventResult();
        }
        console.error("[Webhook] Transaction error:", error);
        return { body: { success: false, error: "Failed to process webhook" }, status: 500 };
    }
}

function duplicateEventResult(): AutopayResult {
    return { body: { success: true, message: "Duplicate event already processed" } };
}

async function sendAutopayReceipt({ subscription, paymentId, receiptNumber }: AutopayNotification) {
    try {
        const { sendDonationReceiptEmail } = await import("@/lib/email");
        await sendDonationReceiptEmail(subscription.donorEmail, {
            donorName: subscription.donorName, amount: subscription.amount, receiptNumber,
            date: new Date().toISOString(), purpose: subscription.purpose || "Autopay Donation",
            transactionId: paymentId, wants80G: subscription.wants80G ?? Boolean(subscription.donorPAN),
        });
    } catch (error) {
        console.error("[Webhook] Failed to send receipt email:", error);
    }
}
