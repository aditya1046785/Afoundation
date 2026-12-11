import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { allocateMemberId } from "./member-ids";
import type { AccountAttempt, AccountInput, AccountRecords } from "@/types/member-creation";

function classifyConflict(error: unknown, mode: AccountInput["mode"], attempt: number) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") return "throw";
    const target = error.meta?.target;
    if (mode === "public") {
        let memberConflict = typeof target === "string" && target.includes("memberId");
        if (Array.isArray(target)) memberConflict = target.some(field => String(field).includes("memberId"));
        if (memberConflict && attempt < 4) return "retry";
        return "throw";
    }
    const text = String(target || "");
    if (text.includes("memberId") && attempt < 4) return "retry";
    if (text.includes("email")) return "duplicate";
    return "throw";
}

async function writeAccount(tx: Prisma.TransactionClient, input: AccountInput, attempt: number): Promise<AccountRecords> {
    let memberId = "";
    const options = { mode: input.mode, retryOffset: attempt };
    if (input.mode === "admin") memberId = await allocateMemberId(tx, options);
    const userQuery: Prisma.UserCreateArgs = { data: input.userData };
    if (input.mode === "admin") userQuery.select = { id: true };
    const user = await tx.user.create(userQuery);
    if (input.mode === "public") memberId = await allocateMemberId(tx, { mode: "public", retryOffset: 0 });
    const memberQuery: Prisma.MemberCreateArgs = { data: { ...input.memberData, memberId, userId: user.id } };
    if (input.mode === "admin") memberQuery.select = { id: true, memberId: true };
    const member = await tx.member.create(memberQuery);
    await tx.donation.updateMany({
        where: { donorEmail: input.userData.email, memberId: null }, data: { memberId: member.id },
    });
    return { user, member };
}

async function attemptAccount(input: AccountInput, attempt: number, db: typeof prisma): Promise<AccountAttempt> {
    try {
        const records = await db.$transaction(tx => writeAccount(tx, input, attempt));
        return { kind: "created", records };
    } catch (error) {
        const action = classifyConflict(error, input.mode, attempt);
        if (action === "throw") throw error;
        return { kind: action };
    }
}

export async function createMemberAccount(input: AccountInput, db = prisma): Promise<AccountAttempt> {
    for (let attempt = 0; attempt < 5; attempt++) {
        const result = await attemptAccount(input, attempt, db);
        if (result.kind !== "retry") return result;
    }
    if (input.mode === "public") throw new Error("Failed to allocate unique member ID");
    throw new Error("Unable to generate a unique Member ID. Please try again.");
}
