import type { Donation } from "@prisma/client";
import type { z } from "zod";
import type { donationSchema } from "@/lib/validations";

export type DonationOrderInput = z.infer<typeof donationSchema>;
export type DonationPaymentInput = {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
};
export type DonationListInput = {
    userId: string;
    role: string;
    page: number;
    pageSize: number;
    skip: number;
    search: string;
    status: string;
};
export type DonationResult = { body: Record<string, unknown>; status?: number };
export type CrowdfundingMeta = {
    donationType?: "crowdfunding" | "general";
    crowdfundingCampaignId?: string;
    crowdfundingCampaignTitle?: string;
};
export type DonationTarget = { meta: CrowdfundingMeta | null; purpose?: string; error?: string };
export type DonationPaymentRecord = Pick<Donation,
    "id" | "amount" | "donorEmail" | "donorName" | "receiptNumber" | "purpose" |
    "notes" | "status" | "paidAt"
>;
export type PendingDonationIdentity = {
    memberId: string | null;
    referrerMemberId: string | null;
    orderId: string;
    receiptNumber: string;
};
