import { getPagination } from "@/lib/api/pagination";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listDonations } from "@/logic/donations";

export async function GET(request: NextRequest) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const result = await listDonations({
        userId: session.user.id, role: session.user.role, ...getPagination(searchParams),
        search: searchParams.get("search") || "", status: searchParams.get("status") || "",
    });
    return NextResponse.json(result.body, { status: result.status });
}
