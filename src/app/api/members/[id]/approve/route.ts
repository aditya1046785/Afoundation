import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isActiveMemberAdmin, approveOrRejectMember } from "@/logic/member-approval";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    if (!await isActiveMemberAdmin(session.user.id)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const { id } = await params;
    const body = await request.json();
    const { action, reason } = body;
    const result = await approveOrRejectMember(id, { action, reason });
    return NextResponse.json(result.body, { status: result.status });
}
