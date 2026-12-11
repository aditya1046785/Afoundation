import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import type { ReceiptOperationResult } from "@/types/receipts";

export async function deleteAllReceipts(userId: string, password: string): Promise<ReceiptOperationResult> {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true } });
    if (!user) return { body: { success: false, error: "User not found" }, status: 404 };
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return { body: { success: false, error: "Admin password is incorrect" }, status: 400 };
    const deleted = await prisma.donation.deleteMany({});
    return { body: { success: true, message: `Deleted ${deleted.count} donation records`,
        data: { deletedCount: deleted.count } } };
}
