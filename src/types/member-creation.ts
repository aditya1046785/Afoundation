import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { memberSchema, registerSchema } from "@/lib/validations";

export type RegistrationData = z.infer<typeof registerSchema>;
export type AdminMemberData = z.infer<typeof memberSchema>;
export type MemberOperationResult = {
    body: Record<string, unknown>;
    outcome: "invalid" | "rate_limited" | "created";
    retryAfterSeconds?: number;
};
export type RegistrationValidation =
    | { data: RegistrationData; response?: never }
    | { response: MemberOperationResult; data?: never };
export type AccountInput = {
    mode: "public" | "admin";
    userData: Prisma.UserUncheckedCreateInput;
    memberData: Omit<Prisma.MemberUncheckedCreateInput, "userId" | "memberId">;
};
export type AccountRecords = { user: { id: string }; member: { id: string; memberId: string } };
export type AccountAttempt =
    | { kind: "created"; records: AccountRecords }
    | { kind: "retry" | "duplicate" };
