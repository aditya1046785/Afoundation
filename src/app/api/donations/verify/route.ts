import { NextRequest, NextResponse } from "next/server";
import { verifyDonationPayment } from "@/logic/donation-verification";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return NextResponse.json({ success: false, error: "Missing payment details" }, { status: 400 });
        }
        const result = await verifyDonationPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature });
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Payment verification error:", error);
        return NextResponse.json({ success: false, error: "Payment verification failed" }, { status: 500 });
    }
}
