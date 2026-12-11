import { getApprovedMember } from "@/logic/member-access";
import type { IssuanceListInput } from "@/types/issuance";

export async function issuanceListScope(input: IssuanceListInput) {
    if (input.role === "MEMBER") {
        const member = await getApprovedMember(input.userId);
        if (!member) return { error: "Forbidden: Account is not approved", status: 403 } as const;
        return { memberId: member.id };
    }
    if (!["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(input.role)) {
        return { error: "Forbidden", status: 403 } as const;
    }
    return { memberId: input.memberId || null };
}
