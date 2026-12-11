import type { MemberIdOptions, QueryDb } from "@/types/logic";

// Allocation does not reserve an ID; callers retain their transaction and retries.
export async function allocateMemberId(db: Pick<QueryDb, "member">, options: MemberIdOptions) {
    const year = options.year ?? new Date().getFullYear();
    const prefix = `NF-${year}-`;
    const latest = await db.member.findFirst({
        where: { memberId: { startsWith: prefix } },
        orderBy: { memberId: "desc" },
        select: { memberId: true },
    });
    const parsed = Number.parseInt(latest?.memberId.split("-").pop() || "0", 10);
    let next = 1;
    if (Number.isFinite(parsed)) next = parsed + 1;
    if (options.mode === "admin") {
        if (!(Number.isFinite(parsed) && parsed > 0)) next = 1;
        next += options.retryOffset;
    }
    return `${prefix}${String(next).padStart(4, "0")}`;
}
