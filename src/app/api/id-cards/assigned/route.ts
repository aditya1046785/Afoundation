import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listAssignedCustomCardsForUser } from "@/logic/custom-id-cards";

export async function GET() {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    try {
        const cards = await listAssignedCustomCardsForUser(session.user.id, session.user.email);
        return NextResponse.json({ success: true, data: cards }, { headers: { "Cache-Control": "private, no-store" } });
    } catch (error) {
        console.error("List assigned ID cards error:", error);
        return NextResponse.json({ success: false, error: "Failed to load ID cards." }, { status: 500 });
    }
}
