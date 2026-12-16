import type { AutopaySubscription } from "@prisma/client";
import type { z } from "zod";
import type { autopaySchema } from "@/lib/validations";
import type { RecurringPaymentInput } from "@/types/logic";

export type AutopayCreationInput = z.infer<typeof autopaySchema>;
export type AutopayCallbackInput = { subscriptionId: string; razorpayPaymentId: string; razorpaySignature: string };
export type AutopayResult = { body: Record<string, unknown>; status?: number };
export type AutopayCustomerInput = { donorName: string; donorEmail: string; donorPhone?: string };
export type ProviderCustomer = { id: string; email?: string; contact?: string };
export type ProviderCustomerList = { items?: ProviderCustomer[] };
export type ProviderPlan = { id: string };
export type ProviderSubscription = { id: string; start_at?: number };
export type ProviderMethod = (this: unknown, input: unknown, callback: (error: unknown, result: unknown) => void) => unknown;
export type AutopayProviderIdentity = { customerId: string; planId: string; subscription: ProviderSubscription };
export type SubscriptionPaymentInput = Omit<RecurringPaymentInput, "receiptNumber" | "paidAt">;
export type AutopayNotification = { subscription: AutopaySubscription; receiptNumber: string; paymentId: string };
export type AutopayWebhookPayload = {
    event?: string;
    event_id?: string;
    payload?: {
        subscription?: { entity?: { id?: string; charge_at?: number } };
        payment?: { entity?: { id?: string; amount?: number; currency?: string } };
    };
};
export type AutopayWebhookValidation =
    | { payload: AutopayWebhookPayload; response?: never }
    | { response: AutopayResult; payload?: never };
