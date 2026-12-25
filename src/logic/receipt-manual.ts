import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { findMemberByEmail } from "@/logic/members";
import { resolveReferral } from "@/logic/referrals";
import { allocateReceiptNumber } from "@/logic/receipts";
import type { ManualReceiptInput } from "@/types/receipts";

function optional(value?: string) {
    if (!value) return null;
    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
}

async function identities(data: ManualReceiptInput["data"]) {
    let memberId = optional(data.memberId);
    if (!memberId) {
        const member = await findMemberByEmail(prisma, data.donorEmail, { normalize: false },
            { where: { user: { email: data.donorEmail } }, select: { id: true } });
        memberId = member?.id || null;
    }
    let referrerMemberId = optional(data.referrerMemberId);
    let referralCodeUsed: string | null = null;
    if (!referrerMemberId && data.referralCode) {
        const member = await resolveReferral(prisma, data.referralCode,
            { where: { memberId: data.referralCode }, select: { id: true, memberId: true } });
        referrerMemberId = member?.id || null;
        referralCodeUsed = member?.memberId || null;
    }
    if (referrerMemberId) {
        const member = await prisma.member.findUnique({
            where: { id: referrerMemberId },
            select: { id: true, memberId: true }
        });
        referrerMemberId = member?.id || null;
        referralCodeUsed = member?.memberId || referralCodeUsed;
    }
    if (memberId && referrerMemberId && memberId === referrerMemberId) {
        referrerMemberId = null;
        referralCodeUsed = null;
    }
    return { memberId, referrerMemberId, referralCodeUsed };
}

function notesFor(data: ManualReceiptInput["data"], reference: string | null, receivedBy: string | null) {
    return [`Source: ${data.source}`, `Payment mode: ${data.paymentMode}`,
    reference ? `Payment reference: ${reference}` : null,
    receivedBy ? `Received by: ${receivedBy}` : null, optional(data.notes),
    ].filter(Boolean).join(" | ");
}

export async function createManualReceipt(input: ManualReceiptInput) {
    const { data, userId, userName } = input;
    const paymentReference = optional(data.paymentReference);
    const receivedBy = optional(data.receivedBy) || userName || null;
    const identity = await identities(data);
    const receiptNumber = await allocateReceiptNumber(prisma);
    const now = new Date();
    const donation = await prisma.donation.create({
        data: {
            amount: data.amount, currency: "INR", source: data.source, paymentMode: data.paymentMode,
            paymentReference, receivedBy, recordedByUserId: userId, donorName: data.donorName,
            donorEmail: data.donorEmail, donorPhone: optional(data.donorPhone),
            donorPAN: data.wants80G ? optional(data.donorPAN)?.toUpperCase() : null,
            wants80G: data.wants80G, memberId: identity.memberId,
            referrerMemberId: identity.referrerMemberId, receiptNumber, purpose: optional(data.purpose),
            message: notesFor(data, paymentReference, receivedBy) || null, notes: optional(data.notes),
            status: "COMPLETED", paidAt: now, receiptIssuedAt: now,
        }, include: {
            referrerMember: {
                select: {
                    memberId: true,
                    user: { select: { name: true, email: true } }
                }
            }
        }
    });
    return manualResponse(donation, input, identity.referralCodeUsed, paymentReference, receivedBy);
}

type Created = Prisma.DonationGetPayload<{
    include: {
        referrerMember: { select: { memberId: true; user: { select: { name: true; email: true } } } }
    }
}>;

function manualResponse(donation: Created, input: ManualReceiptInput,
    referralCodeUsed: string | null, paymentReference: string | null, receivedBy: string | null) {
    return {
        id: donation.id, receiptNumber: donation.receiptNumber, amount: donation.amount,
        donorName: donation.donorName, donorEmail: donation.donorEmail, source: input.data.source,
        paymentMode: input.data.paymentMode, paymentReference, transactionId: paymentReference,
        status: donation.status, paidAt: donation.paidAt, receiptIssuedAt: donation.paidAt,
        recordedByUserId: input.userId, recordedByName: input.userName || null, receivedBy,
        referralCodeUsed, isReferral: Boolean(donation.referrerMemberId),
        referral: donation.referrerMember ? {
            memberId: donation.referrerMember.memberId,
            name: donation.referrerMember.user?.name || null,
            email: donation.referrerMember.user?.email || null
        } : null,
    };
}
