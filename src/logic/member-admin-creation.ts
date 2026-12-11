import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { sendWelcomeEmail } from "@/lib/email";
import { findUserByEmail } from "./users";
import { createMemberAccount } from "./member-account";
import type { AccountInput, AdminMemberData, MemberOperationResult } from "@/types/member-creation";

function memberData(data: AdminMemberData, isApproved: boolean): AccountInput["memberData"] {
    let dateOfBirth: Date | null = null;
    if (data.dateOfBirth) dateOfBirth = new Date(data.dateOfBirth);
    return {
        fatherName: data.fatherName, dateOfBirth, gender: data.gender, address: data.address,
        city: data.city, state: data.state, pincode: data.pincode, aadharNumber: data.aadharNumber,
        occupation: data.occupation, membershipType: data.membershipType || "GENERAL", photo: data.photo, isApproved,
    };
}

export async function createAdminMember(data: AdminMemberData, isApproved: boolean): Promise<MemberOperationResult> {
    const email = data.email;
    const existing = await findUserByEmail(prisma, email, { normalize: false }, { where: { email }, select: { id: true } });
    const duplicate: MemberOperationResult = { body: { success: false, error: "Email already registered." }, outcome: "invalid" };
    if (existing) return duplicate;
    const password = await bcrypt.hash(data.password || "Admin@123", 10);
    const result = await createMemberAccount({
        mode: "admin", userData: { name: data.name, email, phone: data.phone, position: data.position, password, role: "MEMBER" },
        memberData: memberData(data, isApproved),
    });
    if (result.kind === "duplicate") return duplicate;
    if (result.kind !== "created") throw new Error("Unable to generate a unique Member ID. Please try again.");
    const { user, member } = result.records;
    const emailSent = await sendWelcomeEmail(email, data.name, member.memberId);
    let message = "Member created successfully, but the welcome email could not be sent.";
    if (emailSent) message = "Member created successfully and welcome email sent.";
    return {
        body: { success: true, data: { userId: user.id, memberRecordId: member.id, memberId: member.memberId }, emailSent, message },
        outcome: "created",
    };
}
