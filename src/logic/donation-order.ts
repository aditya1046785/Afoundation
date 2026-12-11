import prisma from "@/lib/prisma";
import razorpay from "@/lib/razorpay";
import { allocateReceiptNumber } from "@/logic/receipts";
import { findMemberByEmail } from "@/logic/members";
import { resolveReferral } from "@/logic/referrals";
import { getDonationTarget } from "@/logic/donation-order-target";
import type { DonationOrderInput, DonationResult, DonationTarget, PendingDonationIdentity } from "@/types/donations";

export async function createDonationOrder(input: DonationOrderInput): Promise<DonationResult> {
    const target = await getDonationTarget(input);
    if (target.error) return { body: { success: false, error: target.error }, status: 400 };
    const receiptNumber = await allocateReceiptNumber(prisma, { checkCollisions: false });
    const order = await createOrder(input, target, receiptNumber);
    const attribution = await getDonationAttribution(input);
    const donation = await savePendingDonation(input, target, { ...attribution, orderId: order.id, receiptNumber });
    return { body: { success: true, data: {
        orderId: order.id, amount: order.amount, currency: order.currency, donationId: donation.id, receiptNumber,
    } } };
}

function createOrder(input: DonationOrderInput, target: DonationTarget, receiptNumber: string) {
    return razorpay.orders.create({
        amount: Math.round(input.amount * 100), currency: "INR", receipt: receiptNumber,
        notes: {
            donorName: input.donorName, donorEmail: input.donorEmail, purpose: target.purpose || "General Donation",
            donationType: target.meta?.donationType || "general",
            crowdfundingCampaignId: target.meta?.crowdfundingCampaignId || "",
        },
    });
}

async function getDonationAttribution(input: DonationOrderInput) {
    const member = await findMemberByEmail(prisma, input.donorEmail, { normalize: false }, {});
    let referrerMemberId: string | null = null;
    if (input.referralCode) {
        const referrer = await resolveReferral(prisma, input.referralCode, { where: { memberId: input.referralCode }, select: { id: true } });
        if (referrer && referrer.id !== member?.id) referrerMemberId = referrer.id;
    }
    return { memberId: member?.id || null, referrerMemberId };
}

function savePendingDonation(
    input: DonationOrderInput, target: DonationTarget,
    identity: PendingDonationIdentity,
) {
    let donorPAN = null;
    if (input.wants80G) donorPAN = input.donorPAN!.trim().toUpperCase();
    let notes = null;
    if (target.meta) notes = JSON.stringify(target.meta);
    return prisma.donation.create({ data: {
        amount: input.amount, currency: "INR", donorName: input.donorName,
        donorEmail: input.donorEmail.trim().toLowerCase(), eventId: input.eventId || null,
        donorPhone: input.donorPhone, donorPAN, wants80G: input.wants80G,
        memberId: identity.memberId, referrerMemberId: identity.referrerMemberId,
        razorpayOrderId: identity.orderId, receiptNumber: identity.receiptNumber,
        purpose: target.purpose, message: input.message, notes, status: "PENDING",
    } });
}
