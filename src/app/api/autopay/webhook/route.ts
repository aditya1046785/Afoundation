import { NextRequest, NextResponse } from "next/server";
import { handleAutopayWebhook } from "@/logic/autopay-webhook";

export async function POST(request: NextRequest) {
    try {
        const signature = request.headers.get("x-razorpay-signature");
        if (!signature) return NextResponse.json({ success: false, error: "Missing signature" }, { status: 400 });
        const rawBody = await request.text();
        const result = await handleAutopayWebhook(rawBody, signature, request.headers.get("x-razorpay-event-id"));
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Error processing webhook:", error);
        return NextResponse.json({ success: false, error: "Failed to process webhook" }, { status: 500 });
    }
}
