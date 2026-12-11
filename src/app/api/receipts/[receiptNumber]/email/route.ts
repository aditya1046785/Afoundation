import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { emailReceipt } from "@/logic/receipt-document-actions";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER"] as const;
type Params = { receiptNumber: string };

export async function POST(request: NextRequest, { params }: { params: Promise<Params> }) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!ADMIN_ROLES.includes(session.user.role as (typeof ADMIN_ROLES)[number])) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const { receiptNumber } = await params;
    const body = await request.json().catch(() => ({}));
    const manualTargetEmail = typeof body?.to === "string" ? body.to.trim() : "";
    const result = await emailReceipt(receiptNumber, manualTargetEmail);
    return NextResponse.json(result.body, { status: result.status });
}
