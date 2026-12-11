import { getPagination } from "@/lib/api/pagination";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { manualDonationSchema } from "@/lib/validations";
import { listReceipts } from "@/logic/receipt-list";
import { createManualReceipt } from "@/logic/receipt-manual";
import { deleteAllReceipts } from "@/logic/receipt-deletion";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER"] as const;

async function staffSession() {
    const session = await auth();
    if (!session?.user) return { error: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }) };
    if (!ADMIN_ROLES.includes(session.user.role as (typeof ADMIN_ROLES)[number])) {
        return { error: NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 }) };
    }
    return { user: session.user };
}

export async function GET(request: NextRequest) {
    const access = await staffSession();
    if (access.error) return access.error;
    const params = new URL(request.url).searchParams;
    const { page, pageSize, skip } = getPagination(params);
    const data = await listReceipts({ page, pageSize, skip,
        search: (params.get("search") || "").trim(), status: (params.get("status") || "").trim(),
        source: (params.get("source") || "").trim(), paymentMode: (params.get("paymentMode") || "").trim(),
        referralOnly: params.get("referralOnly") === "true", from: params.get("from"), to: params.get("to"),
    });
    return NextResponse.json({ success: true, data });
}

export async function POST(request: NextRequest) {
    const access = await staffSession();
    if (access.error) return access.error;
    try {
        const body = await request.json();
        const validation = manualDonationSchema.safeParse(body);
        if (!validation.success) return NextResponse.json({ success: false,
            error: validation.error.issues[0]?.message || "Invalid input" }, { status: 400 });
        const data = await createManualReceipt({ data: validation.data,
            userId: access.user!.id, userName: access.user!.name });
        return NextResponse.json({ success: true, message: "Receipt generated successfully", data });
    } catch (error) {
        console.error("Manual receipt creation error:", error);
        return NextResponse.json({ success: false, error: "Failed to generate receipt" }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    const access = await staffSession();
    if (access.error) return access.error;
    try {
        const body = await request.json().catch(() => ({}));
        const password = typeof body.password === "string" ? body.password : "";
        const confirmText = typeof body.confirmText === "string" ? body.confirmText.trim() : "";
        if (!password) return NextResponse.json({ success: false, error: "Admin password is required" }, { status: 400 });
        if (confirmText !== "DELETE ALL") return NextResponse.json({ success: false,
            error: "Type DELETE ALL to confirm bulk deletion" }, { status: 400 });
        const result = await deleteAllReceipts(access.user!.id, password);
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Delete all donations error:", error);
        return NextResponse.json({ success: false, error: "Failed to delete donation records" }, { status: 500 });
    }
}
