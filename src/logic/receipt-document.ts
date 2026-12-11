import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getReceiptByNumber } from "@/logic/receipts";
import type { ReceiptPdfData } from "@/lib/receipt-pdf";

const receiptFields = {
    receiptNumber: true, donorName: true, donorEmail: true, donorPhone: true,
    donorPAN: true, wants80G: true, amount: true, purpose: true,
    source: true, paymentMode: true, paymentReference: true,
    razorpayPaymentId: true, razorpayOrderId: true, paidAt: true, createdAt: true,
} as const;

export type ReceiptDocument = Prisma.DonationGetPayload<{ select: typeof receiptFields }>;

export function getReceiptForEmail(receiptNumber: string) {
    return getReceiptByNumber(prisma, receiptNumber, {
        where: { receiptNumber }, select: receiptFields,
    });
}

export function getReceiptForPdf(receiptNumber: string) {
    return getReceiptByNumber(prisma, receiptNumber, {
        where: { receiptNumber }, select: { ...receiptFields, status: true },
    });
}

export function receiptPdfData(donation: ReceiptDocument, email: boolean): ReceiptPdfData {
    const fallback = email ? `MANUAL-${donation.receiptNumber}` : null;
    return {
        receiptNumber: donation.receiptNumber, donorName: donation.donorName,
        donorEmail: donation.donorEmail, donorPhone: donation.donorPhone,
        donorPAN: donation.donorPAN, wants80G: donation.wants80G === true,
        amount: donation.amount,
        purpose: email ? donation.purpose || "General Donation" : donation.purpose,
        source: donation.source, paymentMode: donation.paymentMode,
        transactionId: donation.paymentReference || donation.razorpayPaymentId || donation.razorpayOrderId || fallback,
        date: donation.paidAt || donation.createdAt,
    };
}

export function receiptEmailData(donation: ReceiptDocument) {
    const pdfData = receiptPdfData(donation, true);
    return {
        donorName: donation.donorName, amount: donation.amount,
        receiptNumber: donation.receiptNumber,
        date: pdfData.date.toISOString(), purpose: pdfData.purpose || "General Donation",
        transactionId: pdfData.transactionId || `MANUAL-${donation.receiptNumber}`,
        wants80G: donation.wants80G === true,
    };
}
