import { z } from "zod";

const panForTaxBenefit = (data: { wants80G: boolean; donorPAN?: string }, ctx: z.RefinementCtx) => {
    if (data.wants80G && !data.donorPAN?.trim()) {
        ctx.addIssue({ code: "custom", path: ["donorPAN"], message: "PAN is required for the 80G tax benefit" });
    } else if (data.wants80G && !/^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(data.donorPAN!.trim())) {
        ctx.addIssue({ code: "custom", path: ["donorPAN"], message: "Enter a valid 10-character PAN" });
    }
};

export const donationSchema = z.object({
    amount: z.number().min(1, "Amount must be at least ₹1"),
    donorName: z.string().min(2, "Name must be at least 2 characters"),
    donorEmail: z.string().email("Invalid email address"),
    donorPhone: z
        .string()
        .optional()
        .refine(
            (val) => !val || (val.length === 10 && /^[6-9]\d{9}$/.test(val)),
            "Enter a valid 10-digit Indian phone number"
        ),
    donorPAN: z.string().optional(),
    wants80G: z.boolean(),
    purpose: z.string().optional(),
    message: z.string().optional(),
    referralCode: z.string().trim().optional(),
    eventId: z.string().trim().min(1).optional(),
    donationType: z.enum(["general", "crowdfunding"]).optional(),
    crowdfundingCampaignId: z.string().trim().optional(),
    crowdfundingCampaignTitle: z.string().trim().optional(),
}).superRefine(panForTaxBenefit);

export const manualDonationSchema = z.object({
    amount: z.number().min(1, "Amount must be at least ₹1"),
    donorName: z.string().min(2, "Name must be at least 2 characters"),
    donorEmail: z.string().email("Invalid email address"),
    donorPhone: z
        .string()
        .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian phone number")
        .optional()
        .or(z.literal("")),
    donorPAN: z.string().optional(),
    wants80G: z.boolean(),
    source: z.enum(["OFFLINE", "MANUAL"]).default("MANUAL"),
    paymentMode: z.enum(["UPI", "BANK_TRANSFER", "CASH", "CHEQUE", "CARD", "OTHER"]),
    paymentReference: z.string().trim().optional(),
    receivedBy: z.string().trim().optional(),
    purpose: z.string().trim().optional(),
    notes: z.string().trim().optional(),
    referralCode: z.string().trim().optional(),
    referrerMemberId: z.string().trim().optional(),
    memberId: z.string().trim().optional(),
}).superRefine((data, ctx) => {
    panForTaxBenefit(data, ctx);
    const paymentReference = data.paymentReference?.trim() || "";

    if (data.paymentMode !== "CASH" && !paymentReference) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Transaction ID / reference is required for non-cash payments",
            path: ["paymentReference"],
        });
    }
});

export const autopaySchema = z.object({
    amount: z.number().min(1, "Amount must be at least ₹1"),
    frequency: z.enum(["WEEKLY", "MONTHLY", "YEARLY"]),
    donorName: z.string().min(2, "Name must be at least 2 characters"),
    donorEmail: z.string().email("Invalid email address"),
    donorPhone: z
        .string()
        .optional()
        .refine(
            (val) => !val || (val.length === 10 && /^[6-9]\d{9}$/.test(val)),
            "Enter a valid 10-digit Indian phone number"
        ),
    donorPAN: z.string().optional(),
    wants80G: z.boolean(),
    purpose: z.string().optional(),
    message: z.string().optional(),
    referralCode: z.string().trim().optional(),
}).superRefine(panForTaxBenefit);

export type DonationInput = z.infer<typeof donationSchema>;
export type ManualDonationInput = z.infer<typeof manualDonationSchema>;
export type AutopayInput = z.infer<typeof autopaySchema>;
