import { amountToWords } from "@/lib/utils";
import type { DonationPaymentMode, DonationSource } from "@/types";
import { getReceiptPaymentMark } from "@/lib/receipt-payment-mark";

export type MemberIDCardPDFData = {
    memberName: string;
    memberEmail: string;
    memberId: string;
    membershipType: string;
    cardNumber: string;
    joinDate: string;
    expiryDate: string;
    qrCodeData?: string | null;
    initials?: string;
};

export type ReceiptPDFInput = {
    receiptNumber: string;
    donorName: string;
    donorEmail: string;
    donorPhone?: string;
    donorPAN?: string;
    amount: number;
    purpose?: string;
    transactionId?: string;
    date: Date;
};

export function sanitizePdfFileName(value: string, fallback = "member-id-card"): string {
    return value
        .trim()
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80) || fallback;
}

export function getInitialsFromName(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "M";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function toRgbArray(hex?: string): [number, number, number] {
    const cleaned = (hex || "#111827").replace("#", "");
    const full = cleaned.length === 3
        ? cleaned.split("").map((ch) => ch + ch).join("")
        : cleaned;
    const int = Number.parseInt(full, 16);
    if (Number.isNaN(int)) return [17, 24, 39];
    return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

export function fontStyleFromWeight(fontWeight: number): "bold" | "normal" {
    if (fontWeight >= 700) return "bold";
    return "normal";
}

export function formatReceiptPdfDate(date: Date): string {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(date).replaceAll("/", " / ");
}

export function formatReceiptAmountAndWords(amount: number): { formattedAmount: string; words: string } {
    const paiseTotal = Math.round(amount * 100);
    const rupees = Math.floor(paiseTotal / 100);
    const paise = paiseTotal % 100;
    const formattedAmount = new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: paise ? 2 : 0,
        maximumFractionDigits: 2,
    }).format(amount);
    const rupeeWords = amountToWords(rupees).replace(/ Rupees Only$/, "");
    const words = paise
        ? `${rupeeWords} and ${amountToWords(paise).replace(/ Rupees Only$/, "")} Paise Only`
        : `${rupeeWords} Only`;
    return { formattedAmount, words };
}

export function getReceiptPaymentCheckPosition(
    source: DonationSource,
    paymentMode: DonationPaymentMode | null
): { checkX: number | null; textMark: string | null } {
    const mark = getReceiptPaymentMark(source, paymentMode);
    if (mark === "CASH") return { checkX: 333, textMark: null };
    if (mark === "UPI_ONLINE") return { checkX: 458, textMark: null };
    if (mark === "BANK_TRANSFER") return { checkX: 655, textMark: null };
    if (mark === "CHEQUE") return { checkX: 867, textMark: null };
    if (mark === "CARD") return { checkX: null, textMark: "[X] Card" };
    if (mark === "OTHER") return { checkX: null, textMark: "[X] Other" };
    return { checkX: null, textMark: null };
}
