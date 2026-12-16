import { NextResponse } from "next/server";
import { verifyPublicDocument } from "@/logic/public-verification";

export async function POST(request: Request) {
    let input: unknown;
    try { input = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
    if (!input || typeof input !== "object") return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    const { type, reference, email } = input as Record<string, unknown>;
    if (!["card", "certificate", "receipt"].includes(String(type)) ||
        typeof reference !== "string" || !reference.trim() || reference.length > 100 ||
        (type === "receipt" && (typeof email !== "string" || !email.trim())) ||
        (email !== undefined && (typeof email !== "string" || email.length > 254))) {
        return NextResponse.json({ error: "Enter valid document details" }, { status: 400 });
    }
    try {
        const result = await verifyPublicDocument(type as string, reference, typeof email === "string" ? email : "");
        return NextResponse.json({ result }, { headers: { "Cache-Control": "no-store" } });
    } catch {
        return NextResponse.json({ error: "Verification is temporarily unavailable" }, { status: 503 });
    }
}
