import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { issuanceListScope } from "@/logic/issuance-access";
import { listIDCards, issueIDCard } from "@/logic/id-card-issuance";

export async function GET(request: NextRequest) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const scope = await issuanceListScope({ userId: session.user.id, role: session.user.role,
        memberId: searchParams.get("memberId") || "" });
    if ("error" in scope) return NextResponse.json({ success: false, error: scope.error }, { status: scope.status });
    const idCards = await listIDCards(scope.memberId);
    return NextResponse.json({ success: true, data: { idCards } });
}

export async function POST(request: NextRequest) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(session.user.role);
    const isMember = session.user.role === "MEMBER";
    if (!isAdmin && !isMember) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    try {
        const body = isAdmin ? await request.json() as Record<string, unknown> : undefined;
        const result = await issueIDCard({ userId: session.user.id, isAdmin, body });
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Issue ID card error:", error);
        return NextResponse.json({ success: false, error: "Failed to issue ID card." }, { status: 500 });
    }
}
