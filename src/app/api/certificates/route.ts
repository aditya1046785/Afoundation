import { getPagination } from "@/lib/api/pagination";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { certificateSchema } from "@/lib/validations";
import { issuanceListScope } from "@/logic/issuance-access";
import { listCertificates, issueCertificate } from "@/logic/certificate-issuance";

export async function GET(request: NextRequest) {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const { page, pageSize, skip } = getPagination(searchParams);
    const scope = await issuanceListScope({ userId: session.user.id, role: session.user.role,
        memberId: searchParams.get("memberId") || "" });
    if ("error" in scope) return NextResponse.json({ success: false, error: scope.error }, { status: scope.status });
    const data = await listCertificates(scope.memberId, page, pageSize, skip);
    return NextResponse.json({ success: true, data });
}

export async function POST(request: NextRequest) {
    const session = await auth();
    if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    try {
        const body = await request.json();
        const validation = certificateSchema.safeParse(body);
        if (!validation.success) return NextResponse.json({ success: false,
            error: validation.error.issues[0]?.message }, { status: 400 });
        const result = await issueCertificate(validation.data);
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Issue certificate error:", error);
        return NextResponse.json({ success: false, error: "Failed to issue certificate." }, { status: 500 });
    }
}
