import type { DonationPaymentMode, DonationSource } from "@/types";

export type ReceiptPaymentMark = DonationPaymentMode | "UPI_ONLINE";

export function getReceiptPaymentMark(
    source: DonationSource,
    paymentMode: DonationPaymentMode | null,
): ReceiptPaymentMark | null {
    if (source === "ONLINE") return "UPI_ONLINE";
    if (paymentMode === "UPI") return "UPI_ONLINE";
    return paymentMode;
}
