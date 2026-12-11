import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prepareReceiptDownload } from "@/logic/receipt-document-actions";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER"] as const;
type Params = { receiptNumber: string };

export async function GET(request: NextRequest, { params }: { params: Promise<Params> }) {
    const { receiptNumber } = await params;
    const paymentId = request.nextUrl.searchParams.get("paymentId")?.trim() || null;
    const session = await auth();
    const isAdmin = Boolean(session?.user && ADMIN_ROLES.includes(session.user.role as (typeof ADMIN_ROLES)[number]));
    if (!isAdmin && !paymentId) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    const result = await prepareReceiptDownload(receiptNumber, paymentId, isAdmin);
    if ("error" in result) {
        return NextResponse.json({ success: false, error: result.error }, { status: result.status });
    }
    return new NextResponse(new Uint8Array(result.pdfBuffer), {
        status: 200,
        headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=Receipt-${result.receiptNumber}.pdf`,
            "Cache-Control": "private, max-age=60",
        },
    });
}
