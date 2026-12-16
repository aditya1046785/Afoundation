import type { Prisma } from "@prisma/client";
import { generateReceiptNumber } from "@/lib/utils";
import type { QueryDb } from "@/types/logic";

export function getReceiptByNumber<T extends Prisma.DonationFindUniqueArgs>(
    db: Pick<QueryDb, "donation">, receiptNumber: string,
    query: T & Prisma.SelectSubset<T, Prisma.DonationFindUniqueArgs>,
) {
    return db.donation.findUnique<T>({ ...(query as T), where: { receiptNumber } } as Prisma.SelectSubset<T, Prisma.DonationFindUniqueArgs>);
}

export async function allocateReceiptNumber(db: Pick<QueryDb, "$queryRaw">) {
    const [row] = await db.$queryRaw<{ serial: bigint }[]>`SELECT nextval('donation_receipt_seq') AS serial`;
    const serial = Number(row.serial);
    if (!Number.isSafeInteger(serial) || serial < 1) throw new Error("Invalid receipt serial");
    return generateReceiptNumber(serial - 1);
}
