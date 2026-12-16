import prisma from "@/lib/prisma";

export type VerificationResult = {
    kind: "ID card" | "Certificate" | "Payment receipt";
    status: "verified" | "expired" | "revoked";
    number: string;
    details: { label: string; value: string }[];
};

export async function verifyPublicDocument(type: string, reference: string, email = "") {
    const value = reference.trim();
    if (!value || value.length > 100) return null;
    if (type === "card") {
        const card = await prisma.iDCard.findFirst({ where: { OR: [
            { cardNumber: value }, { id: value }, { member: { memberId: value } },
        ] }, include: { member: { include: { user: { select: { name: true } } } } },
        orderBy: { createdAt: "desc" } });
        if (!card) return null;
        const status = !card.isActive || !card.member.isApproved ? "revoked"
            : card.expiryDate < new Date() ? "expired" : "verified";
        return { kind: "ID card", status, number: card.cardNumber, details: [
            { label: "Name", value: card.member.user.name },
            { label: "Member ID", value: card.member.memberId },
            { label: "Issued", value: card.issueDate.toLocaleDateString("en-IN") },
            { label: "Valid until", value: card.expiryDate.toLocaleDateString("en-IN") },
        ] } satisfies VerificationResult;
    }
    if (type === "certificate") {
        const certificate = await prisma.certificate.findFirst({ where: { OR: [
            { certificateNo: value }, { id: value },
        ] }, include: { member: { include: { user: { select: { name: true } } } } } });
        if (!certificate) return null;
        return { kind: "Certificate", status: "verified", number: certificate.certificateNo,
            details: [
                { label: "Recipient", value: certificate.member.user.name },
                { label: "Title", value: certificate.title },
                { label: "Issued", value: certificate.issueDate.toLocaleDateString("en-IN") },
            ] } satisfies VerificationResult;
    }
    if (type !== "receipt" || !email.trim()) return null;
    const receipt = await prisma.donation.findUnique({ where: { receiptNumber: value } });
    if (!receipt || receipt.donorEmail.toLowerCase() !== email.trim().toLowerCase()) return null;
    if (receipt.status !== "COMPLETED") return null;
    return { kind: "Payment receipt", status: "verified", number: receipt.receiptNumber,
        details: [
            { label: "Donor", value: receipt.donorName },
            { label: "Amount", value: `₹${receipt.amount.toLocaleString("en-IN")}` },
            { label: "Paid", value: (receipt.paidAt || receipt.receiptIssuedAt || receipt.createdAt).toLocaleDateString("en-IN") },
        ] } satisfies VerificationResult;
}
