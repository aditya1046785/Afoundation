import { randomUUID } from "node:crypto";
import prisma from "@/lib/prisma";
import { generateVerifyCardQRCode } from "@/lib/qr-generator";
import { sendCustomIDCardEmail } from "@/lib/email";
import {
    defaultExpiryForCardType,
    formatCustomCardNumber,
    formatShortCardDate,
    getCustomCardLabel,
    getCustomCardLayout,
    parseCustomCardSequence,
    sanitizeCardFileName,
} from "@/logic/custom-card-layout";
import { generateCustomIDCardPdfBuffer } from "@/logic/custom-card-pdf";
import {
    CUSTOM_CARD_TYPES,
    normalizeEmail,
    type CustomCardType,
    type CustomIDCardInput,
    type RegisteredMemberOption,
} from "@/schemas/id-cards";

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);

async function nextSequenceForType(cardType: CustomCardType): Promise<number> {
    const prefix = getCustomCardLayout(cardType).prefix;
    const rows = await prisma.iDCard.findMany({
        where: { cardNumber: { startsWith: prefix } },
        select: { cardNumber: true },
    });
    let maxSeq = 0;
    for (const row of rows) {
        const seq = parseCustomCardSequence(cardType, row.cardNumber);
        if (seq > maxSeq) maxSeq = seq;
    }
    return maxSeq + 1;
}

async function resolveMemberForCard(input: CustomIDCardInput) {
    const byId = input.memberId.trim();
    if (byId) {
        return prisma.member.findUnique({
            where: { id: byId },
            select: { id: true, isApproved: true, user: { select: { email: true } } },
        });
    }
    const email = normalizeEmail(input.email || "");
    if (!email) return null;
    const user = await prisma.user.findUnique({
        where: { email },
        select: { email: true, member: { select: { id: true, isApproved: true } } },
    });
    if (!user?.member) return null;
    return { id: user.member.id, isApproved: user.member.isApproved, user: { email: user.email } };
}

export async function searchApprovedMembersForCard(query: string): Promise<RegisteredMemberOption[]> {
    const q = query.trim();
    const members = await prisma.member.findMany({
        where: {
            isApproved: true,
            ...(q ? {
                OR: [
                    { memberId: { contains: q, mode: "insensitive" } },
                    { user: { name: { contains: q, mode: "insensitive" } } },
                    { user: { email: { contains: q, mode: "insensitive" } } },
                ],
            } : {}),
        },
        orderBy: { createdAt: "desc" },
        take: 25,
        select: {
            id: true,
            memberId: true,
            photo: true,
            user: { select: { name: true, email: true, phone: true, position: true, image: true } },
        },
    });
    return members.map((m) => ({
        id: m.id,
        memberId: m.memberId,
        name: m.user.name,
        email: m.user.email,
        phone: m.user.phone || "",
        position: m.user.position || "",
        photoUrl: m.user.image || m.photo || "",
    }));
}

function resolveExpiryDate(cardType: CustomCardType, inputDate: string): Date {
    const raw = inputDate || defaultExpiryForCardType(cardType);
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return new Date(defaultExpiryForCardType(cardType));
    return parsed;
}

function isUniqueConstraintError(error: unknown): boolean {
    return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}

export async function createCustomIDCard(input: CustomIDCardInput, baseUrl?: string) {
    const resolvedMember = await resolveMemberForCard(input);
    if (input.cardType === "OFFICIAL") {
        if (!resolvedMember) {
            return { body: { success: false, error: "Official card requires a registered member" }, status: 400 };
        }
        if (!resolvedMember.isApproved) {
            return { body: { success: false, error: "Member must be approved first" }, status: 400 };
        }
    }

    const email = normalizeEmail(input.email || resolvedMember?.user.email || "");
    const memberId = resolvedMember?.id || null;
    const expiryDate = resolveExpiryDate(input.cardType, input.expiryDate || "");
    const seq = await nextSequenceForType(input.cardType);

    for (let attempt = 0; attempt < 5; attempt += 1) {
        const cardNumber = formatCustomCardNumber(input.cardType, seq + attempt);
        const qrCodeData = await generateVerifyCardQRCode(cardNumber, baseUrl);
        try {
            const card = await prisma.iDCard.create({
                data: {
                    id: randomUUID(),
                    memberId,
                    cardType: input.cardType,
                    cardNumber,
                    holderName: input.fullName,
                    holderEmail: email || null,
                    holderPhone: input.phone,
                    bloodGroup: input.cardType === "SEVAK" ? input.bloodGroup || null : null,
                    designation: input.cardType === "OFFICIAL" || input.cardType === "STAFF" ? input.designation || null : null,
                    photoUrl: input.photoUrl || null,
                    expiryDate,
                    qrCodeData,
                    isActive: true,
                },
            });
            return { body: { success: true, data: card, linkedToDashboard: Boolean(memberId) }, status: 201 };
        } catch (error) {
            if (isUniqueConstraintError(error) && attempt < 4) continue;
            throw error;
        }
    }
    return { body: { success: false, error: "Could not assign unique card ID" }, status: 409 };
}

type CardViewer = { userId: string; role: string; email?: string | null };

async function loadCardWithOwner(id: string) {
    return prisma.iDCard.findUnique({
        where: { id },
        include: { member: { select: { userId: true, memberId: true, user: { select: { name: true, email: true, phone: true } } } } },
    });
}

function canViewCard(card: NonNullable<Awaited<ReturnType<typeof loadCardWithOwner>>>, viewer: CardViewer): boolean {
    if (ADMIN_ROLES.has(viewer.role)) return true;
    if (card.member?.userId && card.member.userId === viewer.userId) return true;
    const viewerEmail = normalizeEmail(viewer.email || "");
    if (viewerEmail && card.holderEmail && normalizeEmail(card.holderEmail) === viewerEmail) return true;
    return false;
}

export async function prepareCustomIDCardPdf(id: string, viewer: CardViewer) {
    const card = await loadCardWithOwner(id);
    if (!card) return { error: "Card not found", status: 404 } as const;
    if (!canViewCard(card, viewer)) return { error: "Forbidden", status: 403 } as const;
    if (card.cardType === "MEMBER") return { error: "Use dashboard PDF for member cards", status: 400 } as const;

    const fullName = card.holderName || card.member?.user?.name || "Member";
    const pdfBuffer = await generateCustomIDCardPdfBuffer({
        cardType: card.cardType,
        cardNumber: card.cardNumber,
        fullName,
        phone: card.holderPhone || card.member?.user?.phone || "—",
        bloodGroup: card.bloodGroup,
        designation: card.designation,
        expiryDate: card.expiryDate,
        photoUrl: card.photoUrl,
        qrCodeData: card.qrCodeData,
    });
    const fileName = `${sanitizeCardFileName(fullName)}_${sanitizeCardFileName(card.cardNumber)}.pdf`;
    return { pdfBuffer, fileName };
}

export async function sendCustomIDCardByEmail(id: string, targetEmail: string) {
    const card = await loadCardWithOwner(id);
    if (!card) return { body: { success: false, error: "Card not found" }, status: 404 };
    if (card.cardType === "MEMBER") {
        return { body: { success: false, error: "Only custom ID cards support PDF email" }, status: 400 };
    }
    const recipient = normalizeEmail(targetEmail);
    const fullName = card.holderName || card.member?.user?.name || "Member";
    const pdfBuffer = await generateCustomIDCardPdfBuffer({
        cardType: card.cardType,
        cardNumber: card.cardNumber,
        fullName,
        phone: card.holderPhone || card.member?.user?.phone || "—",
        bloodGroup: card.bloodGroup,
        designation: card.designation,
        expiryDate: card.expiryDate,
        photoUrl: card.photoUrl,
        qrCodeData: card.qrCodeData,
    });
    const emailSent = await sendCustomIDCardEmail(recipient, {
        name: fullName,
        cardNumber: card.cardNumber,
        cardType: getCustomCardLabel(card.cardType),
        expiryDate: formatShortCardDate(card.expiryDate),
    }, pdfBuffer);
    if (!emailSent) {
        return { body: { success: false, error: "Email delivery failed. Check RESEND_API_KEY." }, status: 500 };
    }
    if (!card.holderEmail) {
        const linked = await prisma.user.findUnique({
            where: { email: recipient },
            select: { member: { select: { id: true } } },
        });
        const linkedMemberId = linked?.member?.id || null;
        await prisma.iDCard.update({
            where: { id: card.id },
            data: { holderEmail: recipient, ...(linkedMemberId && !card.memberId ? { memberId: linkedMemberId } : {}) },
        });
    }
    return { body: { success: true, to: recipient, message: `Sent to ${recipient}` }, status: 200 };
}

export async function listAssignedCustomCardsForUser(userId: string, email: string | null | undefined) {
    const normalized = normalizeEmail(email || "");
    const orFilters: Array<Record<string, unknown>> = [{ member: { userId } }];
    if (normalized) orFilters.push({ holderEmail: normalized });
    return prisma.iDCard.findMany({
        where: { isActive: true, cardType: { in: [...CUSTOM_CARD_TYPES] }, OR: orFilters },
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            cardType: true,
            cardNumber: true,
            holderName: true,
            holderEmail: true,
            holderPhone: true,
            bloodGroup: true,
            designation: true,
            photoUrl: true,
            expiryDate: true,
            qrCodeData: true,
            isActive: true,
            memberId: true,
        },
    });
}
