import { z } from "zod";
import type { partnerApplicationSchema } from "@/lib/partners";

export const partnerVerifySchema = z.object({
  razorpay_order_id: z.string().max(100),
  razorpay_payment_id: z.string().max(100),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

export const PARTNER_APPLICATION_STATUSES = ["APPROVED", "REJECTED", "HIDDEN"] as const;

export const partnerApplicationStatusSchema = z.object({
  status: z.enum(PARTNER_APPLICATION_STATUSES),
});

export type PartnerVerifyInput = z.infer<typeof partnerVerifySchema>;
export type PartnerApplicationInput = z.infer<typeof partnerApplicationSchema>;
export type PartnerApplicationStatus = (typeof PARTNER_APPLICATION_STATUSES)[number];
export type PartnerResult = { status?: number; body: Record<string, unknown> };
