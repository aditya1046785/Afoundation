import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prepareCustomIDCardPdf } from "@/logic/custom-id-cards";

type Params = { id: string };

export async function GET(_request: NextRequest, { params }: { params: Promise<Params> }) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    try {
        const result = await prepareCustomIDCardPdf(id, {
            userId: session.user.id,
            role: session.user.role,
            email: session.user.email,
        });
        if ("error" in result) {
            return NextResponse.json({ success: false, error: result.error }, { status: result.status });
        }
        return new NextResponse(new Uint8Array(result.pdfBuffer), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="${result.fileName}"`,
                "Cache-Control": "private, no-store",
            },
        });
    } catch (error) {
        console.error("Custom ID card PDF error:", error);
        return NextResponse.json({ success: false, error: "Failed to generate PDF." }, { status: 500 });
    }
}
