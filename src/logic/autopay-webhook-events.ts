import type { AutopayStatus, Prisma } from "@prisma/client";
import { AUTOPAY_STATUS_TRANSITIONS, getAllowedFromStates } from "@/lib/state-transitions";
import { processAutopayCharge } from "@/logic/autopay-webhook-charge";
import type { QueryDb } from "@/types/logic";
import type { AutopayNotification, AutopayWebhookPayload } from "@/types/autopay";

export async function dispatchAutopayEvent(tx: QueryDb, body: AutopayWebhookPayload): Promise<AutopayNotification | null> {
    const event = body.event;
    const subscriptionId = body.payload?.subscription?.entity?.id;
    if (event === "subscription.activated" || event === "subscription.resumed") {
        await changeAutopayStatus(tx, subscriptionId, "ACTIVE");
    } else if (event === "subscription.paused") {
        await changeAutopayStatus(tx, subscriptionId, "PAUSED");
    } else if (event === "subscription.cancelled") {
        await changeAutopayStatus(tx, subscriptionId, "CANCELLED");
    } else if (event === "subscription.charged") {
        return processAutopayCharge(tx, subscriptionId, body.payload?.payment?.entity?.id);
    } else if (event === "subscription.failed") {
        console.warn(`[Webhook] Payment failed for subscription ${subscriptionId}`);
    } else {
        console.log(`[Webhook] Unhandled/unknown event type: ${event}`);
    }
    return null;
}

async function changeAutopayStatus(tx: QueryDb, subscriptionId: string | undefined, status: AutopayStatus) {
    if (!subscriptionId) return;
    const allowedFromStates = getAllowedFromStates(AUTOPAY_STATUS_TRANSITIONS, status);
    const data: Prisma.AutopaySubscriptionUpdateManyMutationInput = { status };
    if (status === "CANCELLED") data.endDate = new Date();
    const result = await tx.autopaySubscription.updateMany({
        where: { razorpaySubscriptionId: subscriptionId, status: { in: allowedFromStates } }, data,
    });
    if (result.count === 0) {
        console.log(`[Webhook] Subscription ${subscriptionId} transition to ${status} ignored (current status not in [${allowedFromStates.join(", ")}])`);
        return;
    }
    let verb = "activated";
    if (status === "PAUSED") verb = "paused";
    if (status === "CANCELLED") verb = "cancelled";
    console.log(`[Webhook] Subscription ${subscriptionId} ${verb}`);
}
