import { NextRequest, NextResponse } from "next/server";
import { verifyAutopayCallback } from "@/logic/autopay-callback";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { subscriptionId, razorpayPaymentId, razorpaySignature } = body;
        if (![subscriptionId, razorpayPaymentId, razorpaySignature].every(value => typeof value === "string" && value.length > 0)) {
            return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
        }
        const result = await verifyAutopayCallback({ subscriptionId, razorpayPaymentId, razorpaySignature });
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Error verifying autopay subscription:", error);
        return NextResponse.json({ success: false, error: "Could not verify subscription. Please contact support if you were charged." }, { status: 500 });
    }
}
