import prisma from "@/lib/prisma";
import { CERTIFICATE_LABELS } from "@/lib/constants";
import { generateCertificateQRCode } from "@/lib/qr-generator";
import { sendCertificateIssuedEmail } from "@/lib/email";
import { getMemberIdentity } from "@/logic/members";
import { prepareCertificateNumber } from "@/logic/certificate-numbers";
import type { CertificateIssueInput, CertificateDownloadInput, IssuanceResult } from "@/types/issuance";

const recipient = { include: { user: { select: { name: true, email: true } } } } as const;

export async function listCertificates(memberId: string | null, page: number, pageSize: number, skip: number) {
    const where = memberId ? { memberId } : {};
    const [certificates, total] = await Promise.all([
        prisma.certificate.findMany({ where, include: { member: recipient },
            skip, take: pageSize, orderBy: { createdAt: "desc" } }),
        prisma.certificate.count({ where }),
    ]);
    return { certificates, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

export async function issueCertificate(input: CertificateIssueInput): Promise<IssuanceResult> {
    const member = await getMemberIdentity(prisma, input.memberId,
        { where: { id: input.memberId }, ...recipient });
    if (!member) return { body: { success: false, error: "Member not found" }, status: 404 };
    const certificateNo = await prepareCertificateNumber("issued");
    const qrCodeData = await generateCertificateQRCode(certificateNo);
    const certificate = await prisma.certificate.create({ data: {
        certificateNo, memberId: input.memberId, type: input.type,
        title: input.title, description: input.description, issuedBy: input.issuedBy, qrCodeData,
    } });
    const certTypeLabel = CERTIFICATE_LABELS[input.type] || input.type;
    const emailSent = await sendCertificateIssuedEmail(member.user.email, member.user.name, certTypeLabel, certificateNo);
    return { body: { success: true, data: certificate, emailSent,
        message: emailSent ? "Certificate issued and email sent successfully."
            : "Certificate issued, but the email could not be sent." }, status: 201 };
}

export async function prepareCertificateDownload(input: CertificateDownloadInput): Promise<IssuanceResult> {
    let resolvedName = input.recipientName?.trim() || "";
    if (!resolvedName && input.memberId) {
        const member = await getMemberIdentity(prisma, input.memberId,
            { where: { id: input.memberId }, select: { user: { select: { name: true } } } });
        if (!member) return { body: { success: false, error: "Member not found" }, status: 404 };
        resolvedName = member.user.name;
    }
    if (!resolvedName) return { body: { success: false, error: "Recipient name is required" }, status: 400 };
    const certificateNo = await prepareCertificateNumber("download");
    return { body: { success: true, data: { certificateNo,
        issueDate: new Date().toISOString(), memberName: resolvedName },
        message: "Certificate prepared for download only. It was not issued to any member dashboard." } };
}
