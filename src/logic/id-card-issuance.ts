import prisma from "@/lib/prisma";
import { randomUUID } from "node:crypto";
import { generateMemberQRCode } from "@/lib/qr-generator";
import { generateCardNumber } from "@/lib/utils";
import { sendIDCardIssuedEmail } from "@/lib/email";
import { getMemberForUser, getMemberIdentity } from "@/logic/members";
import type { CardIssueInput, IssuanceResult } from "@/types/issuance";

export function listIDCards(memberId: string | null, take?: number) {
    const where = memberId ? { memberId } : {};
    return prisma.iDCard.findMany({ where, include: {
        member: { include: { user: { select: { name: true, email: true, phone: true } } } },
    }, orderBy: { createdAt: "desc" }, ...(take ? { take } : {}) });
}

async function cardMemberId(input: CardIssueInput) {
    if (input.isAdmin) {
        const memberId = input.body!.memberId as string | undefined;
        if (!memberId) return { error: "Member ID required", status: 400 } as const;
        return { memberId, expiryMonths: (input.body!.expiryMonths ?? 12) as number };
    }
    const ownMember = await getMemberForUser(prisma, input.userId, { where: { userId: input.userId } });
    if (!ownMember) return { error: "Member profile not found", status: 404 } as const;
    if (!ownMember.isApproved) return { error: "Forbidden: Account is not approved", status: 403 } as const;
    return { memberId: ownMember.id, expiryMonths: 12 };
}

export async function issueIDCard(input: CardIssueInput): Promise<IssuanceResult> {
    const target = await cardMemberId(input);
    if ("error" in target) return { body: { success: false, error: target.error }, status: target.status };
    const { memberId, expiryMonths } = target;
    const member = await getMemberIdentity(prisma, memberId, {
        where: { id: memberId }, include: { user: { select: { name: true, email: true } } },
    });
    if (!member) return { body: { success: false, error: "Member not found" }, status: 404 };
    if (!member.isApproved) return { body: { success: false, error: "Member must be approved first" }, status: 400 };
    await prisma.iDCard.updateMany({ where: { memberId, cardType: "MEMBER", isActive: true }, data: { isActive: false } });
    const cardCount = await prisma.iDCard.count();
    const cardNumber = generateCardNumber(cardCount);
    const cardId = randomUUID();
    const qrCodeData = await generateMemberQRCode(cardId);
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + expiryMonths);
    const idCard = await prisma.iDCard.create({ data: { id: cardId, memberId, cardNumber, expiryDate, qrCodeData, isActive: true } });
    const emailSent = await sendIDCardIssuedEmail(member.user.email, member.user.name,
        member.memberId, cardNumber, expiryDate.toISOString().slice(0, 10));
    return { body: { success: true, data: idCard, emailSent,
        message: emailSent ? "ID card issued and email sent successfully."
            : "ID card issued, but the email could not be sent." }, status: 201 };
}
