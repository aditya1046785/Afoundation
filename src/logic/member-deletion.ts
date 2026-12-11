import prisma from "@/lib/prisma";

export async function deleteMember(id: string, isPermanentDelete: boolean) {
    const member = await prisma.member.findUnique({
        where: { id },
        include: { user: { select: { role: true } } },
    });
    if (!member) return { body: { success: false, error: "Member not found" }, status: 404 };

    if (["SUPER_ADMIN", "ADMIN"].includes(member.user.role)) {
        return { body: { success: false, error: "Protected account cannot be deleted." }, status: 403 };
    }

    if (isPermanentDelete) {
        await permanentlyDeleteMember(id, member.userId);

        return { body: { success: true, message: "Member deleted permanently" } };
    }

    // Soft delete — deactivate user
    await prisma.user.update({ where: { id: member.userId }, data: { isActive: false } });
    return { body: { success: true, message: "Member deactivated successfully" } };
}

async function permanentlyDeleteMember(id: string, userId: string) {
    await prisma.$transaction(async (tx) => {
        // Keep donation history while unlinking from the member being deleted.
        await tx.donation.updateMany({ where: { memberId: id }, data: { memberId: null } });
        await tx.member.delete({ where: { id } });
        await tx.user.delete({ where: { id: userId } });
    });
}
