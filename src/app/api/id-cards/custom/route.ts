import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { customIDCardSchema } from "@/schemas/id-cards";
import { createCustomIDCard } from "@/logic/custom-id-cards";

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);

export async function POST(request: NextRequest) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!ADMIN_ROLES.has(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const raw = await request.json().catch(() => null);
    const parsed = customIDCardSchema.safeParse(raw);
    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message || "Invalid card details";
        return NextResponse.json({ success: false, error: message }, { status: 400 });
    }
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.AUTH_URL || request.nextUrl.origin;
        const result = await createCustomIDCard(parsed.data, baseUrl);
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Create custom ID card error:", error);
        return NextResponse.json({ success: false, error: "Failed to generate ID card." }, { status: 500 });
    }
}
