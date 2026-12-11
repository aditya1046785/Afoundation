import prisma from "@/lib/prisma";
import { sendMemberApprovedEmail, sendMemberRejectedEmail } from "@/lib/email";
import type { MemberApprovalInput } from "@/types/member-profile";

export async function isActiveMemberAdmin(userId: string) {
    const caller = await prisma.user.findUnique({
        where: { id: userId }, select: { id: true, role: true, isActive: true },
    });
    return !!caller && caller.isActive && ["SUPER_ADMIN", "ADMIN"].includes(caller.role);
}

export async function approveOrRejectMember(id: string, { action, reason }: MemberApprovalInput) {
    const member = await prisma.member.findUnique({
        where: { id }, include: { user: { select: { name: true, email: true } } },
    });
    if (!member) return { body: { success: false, error: "Member not found" }, status: 404 };
    if (action === "approve") {
        await prisma.member.update({ where: { id }, data: { isApproved: true } });
        const emailSent = await sendMemberApprovedEmail(member.user.email, member.user.name, member.memberId);
        let message = "Member approved successfully";
        if (!emailSent) message = "Member approved, but approval email could not be sent";
        return { body: { success: true, message, emailSent } };
    }
    if (action === "reject") {
        await prisma.member.update({ where: { id }, data: { isApproved: false } });
        await prisma.user.update({ where: { id: member.userId }, data: { isActive: false } });
        const emailSent = await sendMemberRejectedEmail(member.user.email, member.user.name, reason || "Your application did not meet our current requirements.");
        let message = "Member rejected";
        if (!emailSent) message = "Member rejected, but rejection email could not be sent";
        return { body: { success: true, message, emailSent } };
    }
    return { body: { success: false, error: "Invalid action" }, status: 400 };
}
