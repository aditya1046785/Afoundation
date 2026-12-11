import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import type { ReceiptListInput } from "@/types/receipts";

const person = { select: { id: true, memberId: true, user: { select: { name: true, email: true } } } } as const;

function filters(input: ReceiptListInput): Prisma.DonationWhereInput {
    const where: Prisma.DonationWhereInput = {};
    if (input.search) where.OR = [
        { donorName: { contains: input.search, mode: "insensitive" } },
        { donorEmail: { contains: input.search, mode: "insensitive" } },
        { receiptNumber: { contains: input.search, mode: "insensitive" } },
        { razorpayPaymentId: { contains: input.search, mode: "insensitive" } },
        { referrerMember: { memberId: { contains: input.search, mode: "insensitive" } } },
        { referrerMember: { user: { name: { contains: input.search, mode: "insensitive" } } } },
    ];
    if (input.status) where.status = input.status as Prisma.EnumPaymentStatusFilter;
    if (["ONLINE", "OFFLINE", "MANUAL"].includes(input.source)) where.source = input.source as Prisma.EnumDonationSourceFilter;
    if (input.paymentMode) where.paymentMode = input.paymentMode as Prisma.EnumDonationPaymentModeNullableFilter;
    if (input.referralOnly) where.referrerMemberId = { not: null };
    const from = input.from ? new Date(input.from) : null;
    const to = input.to ? new Date(input.to) : null;
    const paidAt: { gte?: Date; lte?: Date } = {};
    if (from && !Number.isNaN(from.getTime())) paidAt.gte = from;
    if (to && !Number.isNaN(to.getTime())) paidAt.lte = to;
    if (Object.keys(paidAt).length) where.paidAt = paidAt;
    return where;
}

export async function listReceipts(input: ReceiptListInput) {
    const where = filters(input);
    const [rows, total] = await Promise.all([
        prisma.donation.findMany({ where, include: { member: person, referrerMember: person },
            orderBy: { createdAt: "desc" }, skip: input.skip, take: input.pageSize }),
        prisma.donation.count({ where }),
    ]);
    const receipts = rows.map((row) => {
        const reference = row.paymentReference || row.razorpayPaymentId || row.razorpayOrderId || null;
        return {
            id: row.id, receiptNumber: row.receiptNumber, amount: row.amount, currency: row.currency,
            donorName: row.donorName, donorEmail: row.donorEmail, donorPhone: row.donorPhone,
            donorPAN: row.donorPAN, wants80G: row.wants80G, source: row.source,
            paymentMode: row.paymentMode, paymentReference: reference, transactionId: reference,
            status: row.status, purpose: row.purpose, message: row.message, notes: row.notes,
            paidAt: row.paidAt, receiptIssuedAt: row.paidAt, createdAt: row.createdAt,
            member: row.member, isReferral: Boolean(row.referrerMemberId),
            referralCodeUsed: row.referrerMember?.memberId || null,
            referral: row.referrerMember ? { id: row.referrerMember.id,
                memberId: row.referrerMember.memberId, name: row.referrerMember.user?.name || null,
                email: row.referrerMember.user?.email || null } : null,
            recordedByUserId: row.recordedByUserId, recordedByName: null, receivedBy: row.receivedBy,
        };
    });
    return { receipts, total, page: input.page, pageSize: input.pageSize,
        totalPages: Math.ceil(total / input.pageSize) };
}
