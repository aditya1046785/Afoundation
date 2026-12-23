import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { searchApprovedMembersForCard } from "@/logic/custom-id-cards";

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);

export async function GET(request: NextRequest) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!ADMIN_ROLES.has(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const q = request.nextUrl.searchParams.get("q") || "";
    try {
        const members = await searchApprovedMembersForCard(q);
        return NextResponse.json({ success: true, data: members }, { headers: { "Cache-Control": "private, no-store" } });
    } catch (error) {
        console.error("Search approved members error:", error);
        return NextResponse.json({ success: false, error: "Failed to load members." }, { status: 500 });
    }
}
