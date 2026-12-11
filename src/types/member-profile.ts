import { z } from "zod";
import { memberSchema } from "@/lib/validations";

export const memberUpdateSchema = memberSchema.partial();
export const profileImageSchema = z.object({
    image: z.string().trim().url("Please provide a valid image URL").or(z.literal("")),
});
export type AdminMemberUpdate = z.infer<typeof memberUpdateSchema>;
// The owner endpoint intentionally keeps its existing unvalidated update contract.
export type OwnerMemberUpdate = Pick<AdminMemberUpdate,
    "name" | "phone" | "fatherName" | "dateOfBirth" | "gender" | "address" |
    "city" | "state" | "pincode" | "occupation" | "photo"
>;
export type MemberApprovalInput = { action?: string; reason?: string };
export type MemberContext = { params: Promise<{ id: string }> };
