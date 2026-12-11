import type { AutopaySubscription, Prisma } from "@prisma/client";

// A full client and a transaction client both satisfy this contract.
export type QueryDb = Prisma.TransactionClient;
export type EmailOptions = { normalize: boolean };
export type MemberIdOptions = {
    mode: "public" | "admin";
    retryOffset: number;
    year?: number;
};
export type ReceiptNumberOptions = { checkCollisions: boolean };
export type OpenEventOptions = {
    now: Date;
    allowNullEndDate: boolean;
};
export type RecurringPaymentInput = {
    subscription: AutopaySubscription;
    paymentId: string;
    receiptNumber: string;
    paidAt: Date;
    mode: "callback" | "webhook";
};
