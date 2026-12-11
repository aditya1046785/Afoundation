import prisma from "@/lib/prisma";
import { PAYMENT_STATUS_TRANSITIONS, getAllowedFromStates } from "@/lib/state-transitions";
import type { CrowdfundingMeta, DonationPaymentInput, DonationPaymentRecord } from "@/types/donations";
import type { QueryDb } from "@/types/logic";

export function findDonationPayment(orderId: string) {
    return prisma.donation.findFirst({
        where: { razorpayOrderId: orderId },
        select: {
            id: true, amount: true, donorEmail: true, donorName: true, receiptNumber: true,
            purpose: true, notes: true, status: true, paidAt: true,
        },
    });
}

function parseCrowdfundingMeta(rawNotes: string | null): CrowdfundingMeta | null {
    if (!rawNotes) return null;
    try {
        const parsed = JSON.parse(rawNotes) as CrowdfundingMeta;
        if (parsed?.donationType !== "crowdfunding" || !parsed.crowdfundingCampaignId) return null;
        return parsed;
    } catch {
        return null;
    }
}

export async function completeDonationPayment(record: DonationPaymentRecord, input: DonationPaymentInput, now: Date) {
    const allowedFromStates = getAllowedFromStates(PAYMENT_STATUS_TRANSITIONS, "COMPLETED");
    const meta = parseCrowdfundingMeta(record.notes);
    let campaignPurpose = null;
    if (meta) campaignPurpose = `Crowdfunding - ${meta.crowdfundingCampaignTitle || "Campaign"}`;
    return prisma.$transaction(async (tx) => {
        const updateResult = await tx.donation.updateMany({
            where: { id: record.id, status: { in: allowedFromStates } },
            data: {
                razorpayPaymentId: input.razorpay_payment_id, razorpaySignature: input.razorpay_signature,
                paymentReference: input.razorpay_payment_id, status: "COMPLETED", paidAt: now,
                receiptIssuedAt: now, purpose: campaignPurpose || record.purpose,
            },
        });
        const transitioned = updateResult.count >= 1;
        if (transitioned) await incrementCampaign(tx, record, meta);
        const donation = await tx.donation.findUnique({ where: { id: record.id } });
        return { donation, transitioned };
    });
}

async function incrementCampaign(tx: QueryDb, record: DonationPaymentRecord, meta: CrowdfundingMeta | null) {
    if (!meta?.crowdfundingCampaignId) return;
    await tx.crowdfundingCampaign.update({
        where: { id: meta.crowdfundingCampaignId }, data: { raised: { increment: record.amount } },
    });
}
