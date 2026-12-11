import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { memberSchema } from "@/lib/validations";
import { createAdminMember } from "@/logic/member-admin-creation";
import { listMembers } from "@/logic/member-list";

export async function GET(request: NextRequest) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    if (!["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const data = await listMembers(new URL(request.url).searchParams);
    return NextResponse.json({ success: true, data });
}

export async function POST(request: NextRequest) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    if (!["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    try {
        const body = await request.json();
        const validation = memberSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
        }
        const result = await createAdminMember(validation.data, body.isApproved === true);
        let status = 400;
        if (result.outcome === "created") status = 201;
        return NextResponse.json(result.body, { status });
    } catch (error) {
        console.error("Create member error:", error);
        return NextResponse.json({ success: false, error: "Failed to create member." }, { status: 500 });
    }
}
