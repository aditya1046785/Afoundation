import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { sendWelcomeEmail } from "@/lib/email";
import { recordRegistrationAttempt } from "@/lib/security";
import { findUserByEmail } from "./users";
import { resolveReferral } from "./referrals";
import { createMemberAccount } from "./member-account";
import { checkRegistrationProtection, validateRegistration } from "./registration-protection";
import type { AccountRecords, MemberOperationResult, RegistrationData } from "@/types/member-creation";

export async function registerAccount(body: unknown, ipAddress: string): Promise<MemberOperationResult> {
    const validation = await validateRegistration(body, ipAddress);
    if (validation.response) return validation.response;
    const data = validation.data;
    const blocked = await checkRegistrationProtection(data, ipAddress);
    if (blocked) return blocked;
    const email = data.email.trim().toLowerCase();
    const existing = await findUserByEmail(prisma, email, { normalize: false }, { where: { email } });
    if (existing) {
        await recordRegistrationAttempt({ ipAddress, email, outcome: "duplicate_email" });
        return { body: { success: false, error: "Email already registered. Please login instead." }, outcome: "invalid" };
    }
    const password = await bcrypt.hash(data.password, 10);
    const code = data.referralCode?.trim() || null;
    let referredByMemberId: string | null = null;
    if (code) {
        const referrer = await resolveReferral(prisma, code, { where: { memberId: code }, select: { id: true } });
        if (!referrer) return { body: { success: false, error: "Invalid referral link. Please use a valid member referral URL." }, outcome: "invalid" };
        referredByMemberId = referrer.id;
    }
    const result = await createMemberAccount({
        mode: "public", userData: { name: data.name, email, phone: data.phone, position: data.position, password, role: "MEMBER" },
        memberData: { membershipType: "GENERAL", referredByMemberId },
    });
    if (result.kind !== "created") throw new Error("Failed to allocate unique member ID");
    return finishRegistration(data, email, result.records, referredByMemberId, ipAddress);
}

async function finishRegistration(data: RegistrationData, email: string, records: AccountRecords, referredByMemberId: string | null, ipAddress: string): Promise<MemberOperationResult> {
    const emailSent = await sendWelcomeEmail(email, data.name, records.member.memberId);
    await recordRegistrationAttempt({ ipAddress, email, outcome: "success" });
    let message = "Registration successful! Welcome email could not be delivered.";
    if (emailSent) message = "Registration successful! Please login.";
    return {
        body: {
            success: true, message,
            data: { userId: records.user.id, memberId: records.member.memberId, referredByMemberId }, emailSent,
        }, outcome: "created",
    };
}
