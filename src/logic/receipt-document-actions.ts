import { generateReceiptPdfBuffer } from "@/lib/receipt-pdf";
import { sendDonationReceiptEmail } from "@/lib/email";
import { getReceiptForPdf, getReceiptForEmail, receiptPdfData, receiptEmailData } from "@/logic/receipt-document";

export async function prepareReceiptDownload(receiptNumber: string, paymentId: string | null, isAdmin: boolean) {
    const donation = await getReceiptForPdf(receiptNumber);
    if (!donation) return { error: "Receipt not found", status: 404 } as const;
    if (!isAdmin) {
        const knownPaymentId = donation.paymentReference || donation.razorpayPaymentId || null;
        if (!knownPaymentId || paymentId !== knownPaymentId || donation.status !== "COMPLETED") {
            return { error: "Forbidden", status: 403 } as const;
        }
    }
    const pdfBuffer = await generateReceiptPdfBuffer(receiptPdfData(donation, false));
    return { pdfBuffer, receiptNumber: donation.receiptNumber };
}

export async function emailReceipt(receiptNumber: string, manualTargetEmail: string) {
    const donation = await getReceiptForEmail(receiptNumber);
    if (!donation) return { body: { success: false, error: "Receipt not found" }, status: 404 };
    const emailTo = manualTargetEmail || donation.donorEmail;
    if (!emailTo) return { body: { success: false, error: "Recipient email is missing" }, status: 400 };
    try {
        const pdfBuffer = await generateReceiptPdfBuffer(receiptPdfData(donation, true));
        const emailSent = await sendDonationReceiptEmail(emailTo, receiptEmailData(donation), pdfBuffer);
        if (!emailSent) return { body: { success: false, error: "Failed to send receipt email" }, status: 500 };
        return { body: { success: true, message: `Receipt emailed to ${emailTo} with PDF attachment`,
            data: { receiptNumber: donation.receiptNumber, to: emailTo } }, status: 200 };
    } catch (error) {
        console.error("Error sending receipt email:", error);
        return { body: { success: false, error: "Failed to process receipt email" }, status: 500 };
    }
}
