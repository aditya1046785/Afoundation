import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { memberUpdateSchema, type MemberContext } from "@/types/member-profile";
import { getOwnedMember, getMemberDetail } from "@/logic/member-profile-queries";
import { updateOwnedMember, updateAdminMember } from "@/logic/member-profile-updates";
import { deleteMember } from "@/logic/member-deletion";

export async function GET(request: NextRequest, { params }: MemberContext) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (session.user.role === "MEMBER") {
        const result = await getOwnedMember(id, session.user.id);
        return NextResponse.json(result.body, { status: result.status });
    }
    if (!["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const result = await getMemberDetail(id);
    return NextResponse.json(result.body, { status: result.status });
}

export async function PUT(request: NextRequest, { params }: MemberContext) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    if (session.user.role === "MEMBER") {
        const result = await updateOwnedMember(id, session.user.id, body);
        return NextResponse.json(result.body, { status: result.status });
    }
    if (!["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    try {
        const validation = memberUpdateSchema.safeParse(body);
        if (!validation.success) return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
        const result = await updateAdminMember(id, validation.data);
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Update member error:", error);
        return NextResponse.json({ success: false, error: "Failed to update member." }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: MemberContext) {
    const session = await auth();
    if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const result = await deleteMember(id, searchParams.get("permanent") === "true");
    return NextResponse.json(result.body, { status: result.status });
}
