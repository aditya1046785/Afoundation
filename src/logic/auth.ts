import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { findUserByEmail } from "@/logic/users";

export async function authenticateCredentials(email: string, password: string) {
  const user = await findUserByEmail(
    prisma,
    email,
    { normalize: true },
    {
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        role: true,
        image: true,
        isActive: true,
      },
    },
  );
  if (!user || !user.isActive) return null;

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) return null;

  let isApproved = true;
  if (user.role === "MEMBER") {
    const member = await prisma.member.findUnique({
      where: { userId: user.id },
      select: { isApproved: true },
    });
    isApproved = member?.isApproved ?? false;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    image: user.image,
    isApproved,
  };
}

export async function refreshUserTokenStatus(userId: string, currentRole?: string) {
  const userRecord = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      isActive: true,
      member: { select: { isApproved: true } },
    },
  });
  if (!userRecord || !userRecord.isActive) return null;
  if (!userRecord.member && (!currentRole || currentRole === "MEMBER")) {
    return null;
  }
  return {
    role: userRecord.role,
    isApproved: userRecord.member?.isApproved,
  };
}
