import prisma from "@/lib/prisma";
import { getOwnedMemberRecord } from "@/logic/member-profile-queries";
import type { AdminMemberUpdate, OwnerMemberUpdate } from "@/types/member-profile";

export async function updateOwnedMember(id: string, userId: string, body: OwnerMemberUpdate) {
    const member = await getOwnedMemberRecord(id, userId);
    if (!member) return { body: { success: false, error: "Not found" }, status: 404 };

    const { fatherName, dateOfBirth, gender, address, city, state, pincode, occupation, photo } = body;
    let birthDate = null;
    if (dateOfBirth) birthDate = new Date(dateOfBirth);
    const updatedMember = await prisma.member.update({
        where: { id },
        data: { fatherName, dateOfBirth: birthDate, gender, address, city, state, pincode, occupation, photo },
    });

    // Also update name and phone in user table
    if (body.name || body.phone) {
        await prisma.user.update({ where: { id: userId }, data: { name: body.name, phone: body.phone } });
    }

    return { body: { success: true, data: updatedMember } };
}

export async function updateAdminMember(id: string, data: AdminMemberUpdate) {
    const member = await prisma.member.findUnique({ where: { id }, include: { user: true } });
    if (!member) return { body: { success: false, error: "Member not found" }, status: 404 };

    const { name, phone, position, fatherName, dateOfBirth, gender, address, city, state, pincode, aadharNumber, occupation, membershipType, photo } = data;

    let birthDate;
    if (dateOfBirth) birthDate = new Date(dateOfBirth);
    await prisma.$transaction([
        prisma.member.update({
            where: { id },
            data: { fatherName, dateOfBirth: birthDate, gender, address, city, state, pincode, aadharNumber, occupation, membershipType, photo },
        }),
        prisma.user.update({ where: { id: member.userId }, data: { name, phone, position } }),
    ]);

    return { body: { success: true, message: "Member updated successfully" } };
}

export async function updateOwnProfileImage(userId: string, value: string) {
    const image = value || null;
    await prisma.$transaction([
        prisma.user.update({ where: { id: userId }, data: { image } }),
        prisma.member.update({ where: { userId }, data: { photo: image } }),
    ]);
    return { success: true, message: "Profile photo updated", data: { image } };
}
