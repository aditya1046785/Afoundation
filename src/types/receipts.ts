import type { ManualDonationInput } from "@/lib/validations";

export type ReceiptListInput = {
    page: number;
    pageSize: number;
    skip: number;
    search: string;
    status: string;
    source: string;
    paymentMode: string;
    referralOnly: boolean;
    from: string | null;
    to: string | null;
};

export type ManualReceiptInput = {
    data: ManualDonationInput;
    userId: string;
    userName: string | null | undefined;
};

export type ReceiptOperationResult = {
    body: Record<string, unknown>;
    status?: number;
};
