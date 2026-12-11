import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getReceiptDetail } from "@/logic/receipt-detail";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER"] as const;
type Params = { receiptNumber: string };

export async function GET(_request: NextRequest, { params }: { params: Promise<Params> }) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    if (!ADMIN_ROLES.includes(session.user.role as (typeof ADMIN_ROLES)[number])) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    const { receiptNumber } = await params;
    const data = await getReceiptDetail(receiptNumber);
    if (!data) return NextResponse.json({ success: false, error: "Receipt not found" }, { status: 404 });
    return NextResponse.json({ success: true, data });
}
