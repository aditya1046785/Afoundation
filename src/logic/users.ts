import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import type { EmailOptions, QueryDb } from "@/types/logic";

export function findUserByEmail<T extends Prisma.UserFindUniqueArgs>(
  db: Pick<QueryDb, "user">,
  email: string,
  options: EmailOptions,
  query: T & Prisma.SelectSubset<T, Prisma.UserFindUniqueArgs>,
) {
  if (options.normalize) email = email.trim().toLowerCase();
  return db.user.findUnique<T>({ ...(query as T), where: { email } } as Prisma.SelectSubset<T, Prisma.UserFindUniqueArgs>);
}

export async function verifyUserPasswordById(userId: string, password: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true } });
  if (!user) return { status: 404 as const, error: "User not found" };
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return { status: 400 as const, error: "Current password is incorrect" };
  return { valid: true as const };
}

export async function changeUserPassword(userId: string, currentPassword: string, newPassword: string) {
  const check = await verifyUserPasswordById(userId, currentPassword);
  if ("error" in check) {
    return { status: check.status, body: { success: false, error: check.error } };
  }
  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
  return { body: { success: true, message: "Password updated successfully" } };
}

export async function getUserPositionByEmail(email: string) {
  const user = await findUserByEmail(prisma, email, { normalize: true }, { where: { email }, select: { position: true } });
  if (!user) return { success: false, position: null };
  return { success: true, position: user.position };
}
