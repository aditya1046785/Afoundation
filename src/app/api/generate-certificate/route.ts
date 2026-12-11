import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateCertificateSchema } from "@/lib/validations";
import { prepareCertificateDownload } from "@/logic/certificate-issuance";

export async function POST(request: NextRequest) {
    const session = await auth();
    if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    try {
        const body = await request.json();
        const parsed = generateCertificateSchema.safeParse(body);
        if (!parsed.success) return NextResponse.json({ success: false,
            error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
        const result = await prepareCertificateDownload(parsed.data);
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Generate certificate error:", error);
        return NextResponse.json({ success: false, error: "Failed to generate certificate" }, { status: 500 });
    }
}
