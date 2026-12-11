import { NextRequest, NextResponse } from "next/server";
import { donationSchema } from "@/lib/validations";
import { createDonationOrder } from "@/logic/donation-order";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const validation = donationSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
        }
        const result = await createDonationOrder(validation.data);
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Create order error:", error);
        return NextResponse.json({ success: false, error: "Failed to create order." }, { status: 500 });
    }
}
