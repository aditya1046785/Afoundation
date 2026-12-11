import type { Prisma } from "@prisma/client";
import { generateReceiptNumber } from "@/lib/utils";
import type { QueryDb, ReceiptNumberOptions } from "@/types/logic";

export function getReceiptByNumber<T extends Prisma.DonationFindUniqueArgs>(
    db: Pick<QueryDb, "donation">, receiptNumber: string,
    query: T & Prisma.SelectSubset<T, Prisma.DonationFindUniqueArgs>,
) {
    return db.donation.findUnique<T>({ ...(query as T), where: { receiptNumber } } as Prisma.SelectSubset<T, Prisma.DonationFindUniqueArgs>);
}

export async function allocateReceiptNumber(
    db: Pick<QueryDb, "donation">, options: ReceiptNumberOptions,
) {
    const count = await db.donation.count();
    if (!options.checkCollisions) return generateReceiptNumber(count);
    for (let offset = 0; offset < 20; offset++) {
        const candidate = generateReceiptNumber(count + offset);
        const existing = await getReceiptByNumber(db, candidate, {
            where: { receiptNumber: candidate }, select: { id: true },
        });
        if (!existing) return candidate;
    }
    const year = new Date().getFullYear();
    const randomSeq = String(Math.floor(Math.random() * 100000)).padStart(5, "0");
    return `DON-${year}-${randomSeq}`;
}
