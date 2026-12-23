import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sendIDCardEmailSchema } from "@/schemas/id-cards";
import { sendCustomIDCardByEmail } from "@/logic/custom-id-cards";

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);
type Params = { id: string };

export async function POST(request: NextRequest, { params }: { params: Promise<Params> }) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!ADMIN_ROLES.has(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const raw = await request.json().catch(() => null);
    const parsed = sendIDCardEmailSchema.safeParse(raw);
    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message || "Valid email required";
        return NextResponse.json({ success: false, error: message }, { status: 400 });
    }
    const { id } = await params;
    try {
        const result = await sendCustomIDCardByEmail(id, parsed.data.to);
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Send ID card email error:", error);
        return NextResponse.json({ success: false, error: "Failed to send email." }, { status: 500 });
    }
}
