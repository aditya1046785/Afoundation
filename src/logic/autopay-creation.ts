import prisma from "@/lib/prisma";
import { getOrCreateAutopayCustomer } from "@/logic/autopay-customer";
import { createAutopayPlan, createProviderSubscription } from "@/logic/autopay-provider";
import { resolveReferral } from "@/logic/referrals";
import { findMemberByEmail } from "@/logic/members";
import type { AutopayCreationInput, AutopayProviderIdentity, AutopayResult } from "@/types/autopay";

export async function createAutopaySubscription(data: AutopayCreationInput): Promise<AutopayResult> {
    if (!process.env.RAZORPAY_WEBHOOK_SECRET || !process.env.RAZORPAY_KEY_SECRET) {
        return { status: 503, body: { success: false, error: "Autopay unavailable" } };
    }
    const input = {
        ...data, donorEmail: data.donorEmail.trim().toLowerCase(),
        donorPhone: data.donorPhone?.trim() || undefined, donorName: data.donorName.trim(),
    };
    const customerId = await getOrCreateAutopayCustomer(input);
    const plan = await createAutopayPlan(input);
    const attribution = await getAutopayAttribution(input);
    const subscription = await createProviderSubscription(input, plan.id, customerId);
    const saved = await saveAutopaySubscription(input, { customerId, planId: plan.id, subscription }, attribution);
    return { body: { success: true, data: {
        subscriptionId: saved.id, razorpaySubscriptionId: subscription.id, amount: input.amount, frequency: input.frequency,
    } } };
}

async function getAutopayAttribution(input: AutopayCreationInput) {
    let referrerMemberId: string | null = null;
    if (input.referralCode) {
        const referrer = await resolveReferral(prisma, input.referralCode, { where: { memberId: input.referralCode }, select: { id: true } });
        if (referrer) referrerMemberId = referrer.id;
    }
    const member = await findMemberByEmail(prisma, input.donorEmail, { normalize: false }, {});
    return { memberId: member?.id || null, referrerMemberId };
}

function saveAutopaySubscription(
    input: AutopayCreationInput, identity: AutopayProviderIdentity,
    attribution: { memberId: string | null; referrerMemberId: string | null },
) {
    let donorPAN = null;
    if (input.wants80G) donorPAN = input.donorPAN!.trim().toUpperCase();
    let startAt = identity.subscription.start_at;
    if (!startAt) startAt = Math.floor(Date.now() / 1000) + 3600;
    return prisma.autopaySubscription.create({ data: {
        donorName: input.donorName, donorEmail: input.donorEmail, donorPhone: input.donorPhone,
        donorPAN, wants80G: input.wants80G, amount: input.amount, frequency: input.frequency,
        currency: "INR", purpose: input.purpose, message: input.message,
        memberId: attribution.memberId, referrerMemberId: attribution.referrerMemberId, referralCodeUsed: input.referralCode,
        razorpayCustomerId: identity.customerId, razorpaySubscriptionId: identity.subscription.id,
        razorpayPlanId: identity.planId, status: "ACTIVE", nextPaymentDate: new Date(startAt * 1000),
    } });
}
