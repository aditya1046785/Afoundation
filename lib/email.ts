import { Resend } from "resend";
import { render } from "@react-email/render";
import { WelcomeEmail } from "@/emails/WelcomeEmail";
import { DonationReceiptEmail } from "@/emails/DonationReceipt";
import { MemberApprovalEmail } from "@/emails/MemberApproval";
import { CertificateIssuedEmail } from "@/emails/CertificateIssued";
import { IDCardIssuedEmail } from "@/emails/IDCardIssued";
import type { ReactElement } from "react";

const resend = new Resend(process.env.RESEND_API_KEY || "");
const FROM = process.env.EMAIL_FROM || "Nirashray Foundation <info@nirashrayfoundation.com>";

type SendEmailOptions = {
    to: string;
    subject: string;
    react: ReactElement;
    logContext: string;
    attachments?: Array<{
        filename: string;
        content: Buffer;
    }>;
};

async function sendEmail({ to, subject, react, logContext, attachments }: SendEmailOptions): Promise<boolean> {
    if (!process.env.RESEND_API_KEY) {
        console.error(`Failed to send ${logContext}: RESEND_API_KEY is not configured.`);
        return false;
    }

    try {
        const html = await render(react);
        const emailPayload: Parameters<typeof resend.emails.send>[0] = {
            from: FROM,
            to,
            subject,
            html,
        };

        // Add attachments if provided
        if (attachments && attachments.length > 0) {
            emailPayload.attachments = attachments;
        }

        const result = await resend.emails.send(emailPayload);
        return !result.error;
    } catch {
        console.error(`Failed to send ${logContext}.`);
        return false;
    }
}

/**
 * Send welcome email to newly registered member
 */
export async function sendWelcomeEmail(to: string, name: string, memberId: string, membershipType = "General") {
    return sendEmail({
        to,
        subject: "Welcome to Nirashray Foundation!",
        react: WelcomeEmail({ name, memberId, membershipType }),
        logContext: "welcome email",
    });
}

/**
 * Send donation receipt email
 */
export async function sendDonationReceiptEmail(
    to: string,
    data: {
        donorName: string;
        amount: number;
        receiptNumber: string;
        date: string;
        purpose: string;
        transactionId: string;
        wants80G?: boolean;
    },
    pdfBuffer?: Buffer
) {
    const attachments = pdfBuffer
        ? [
              {
                  filename: `Receipt_${data.receiptNumber}.pdf`,
                  content: pdfBuffer,
              },
          ]
        : undefined;

    return sendEmail({
        to,
        subject: `Donation Receipt - ${data.receiptNumber}`,
        react: DonationReceiptEmail(data),
        logContext: "donation receipt email",
        attachments,
    });
}

/**
 * Send membership approved email
 */
export async function sendMemberApprovedEmail(to: string, name: string, memberId: string) {
    return sendEmail({
        to,
        subject: "Your Membership has been Approved!",
        react: MemberApprovalEmail({ name, memberId, approved: true }),
        logContext: "approval email",
    });
}

/**
 * Send membership rejected email
 */
export async function sendMemberRejectedEmail(to: string, name: string, reason: string) {
    return sendEmail({
        to,
        subject: "Update on Your Membership Application",
        react: MemberApprovalEmail({ name, memberId: "", approved: false, reason }),
        logContext: "rejection email",
    });
}

/**
 * Send certificate issued email
 */
export async function sendCertificateIssuedEmail(
    to: string,
    name: string,
    certificateType: string,
    certificateNo: string
) {
    return sendEmail({
        to,
        subject: `Your ${certificateType} Certificate is Ready!`,
        react: CertificateIssuedEmail({ name, certificateType, certificateNo }),
        logContext: "certificate email",
    });
}

/**
 * Send ID card issued email
 */
export async function sendIDCardIssuedEmail(
    to: string,
    name: string,
    memberId: string,
    cardNumber: string,
    expiryDate: string
) {
    return sendEmail({
        to,
        subject: "Your ID Card is Ready!",
        react: IDCardIssuedEmail({ name, memberId, cardNumber, expiryDate }),
        logContext: "ID card email",
    });
}

/**
 * Send Sevak or Official ID card email with 2-page PDF attachment
 */
export async function sendCustomIDCardEmail(
    to: string,
    data: { name: string; cardNumber: string; cardType: string; expiryDate: string },
    pdfBuffer: Buffer
) {
    const safeNo = data.cardNumber.replace(/[^a-zA-Z0-9_-]/g, "_");
    return sendEmail({
        to,
        subject: `Your ${data.cardType} ID Card - ${data.cardNumber}`,
        react: IDCardIssuedEmail({
            name: data.name,
            memberId: data.cardNumber,
            cardNumber: data.cardNumber,
            expiryDate: data.expiryDate,
            cardType: data.cardType,
            hasAttachment: true,
        }),
        logContext: "custom ID card email",
        attachments: [{ filename: `ID_Card_${safeNo}.pdf`, content: pdfBuffer }],
    });
}
