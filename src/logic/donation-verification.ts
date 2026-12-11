import type { Donation } from "@prisma/client";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { sendDonationReceiptEmail } from "@/lib/email";
import { findDonationPayment, completeDonationPayment } from "@/logic/donation-payment";
import type { DonationPaymentInput, DonationResult } from "@/types/donations";

export async function verifyDonationPayment(input: DonationPaymentInput): Promise<DonationResult> {
    const paymentId = input.razorpay_payment_id;
    const isValid = verifyRazorpaySignature(input.razorpay_order_id, paymentId, input.razorpay_signature);
    if (!isValid) return { body: { success: false, error: "Invalid payment signature" }, status: 400 };
    const record = await findDonationPayment(input.razorpay_order_id);
    if (!record) return { body: { success: false, error: "Donation not found" }, status: 404 };
    if (record.status === "COMPLETED") return paymentSuccess(record, paymentId, "Payment already verified", false);
    const now = new Date();
    const { donation, transitioned } = await completeDonationPayment(record, input, now);
    if (!donation) return { body: { success: false, error: "Donation not found" }, status: 404 };
    if (!transitioned) {
        console.log(`[Donation Verify] Payment already transitioned or state guard prevented update for ${record.id}`);
        return paymentSuccess(donation, paymentId, "Payment already verified", false);
    }
    const emailSent = await sendDonationReceiptEmail(donation.donorEmail, receiptEmailData(donation, paymentId, now));
    let message = "Payment verified successfully";
    if (!emailSent) message = "Payment verified successfully, but receipt email could not be sent";
    return paymentSuccess(donation, paymentId, message, emailSent);
}

function paymentSuccess(
    donation: Pick<Donation, "id" | "receiptNumber">, paymentId: string, message: string, emailSent: boolean,
): DonationResult {
    return { body: {
        success: true, message,
        data: { receiptNumber: donation.receiptNumber, donationId: donation.id, paymentId }, emailSent,
    } };
}

function receiptEmailData(donation: Donation, paymentId: string, now: Date) {
    return {
        donorName: donation.donorName, amount: donation.amount, receiptNumber: donation.receiptNumber,
        date: (donation.paidAt || now).toISOString(), purpose: donation.purpose || "General Donation",
        transactionId: paymentId, wants80G: donation.wants80G === true,
    };
}
