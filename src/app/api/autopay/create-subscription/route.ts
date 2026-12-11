import { NextRequest, NextResponse } from "next/server";
import { autopaySchema } from "@/lib/validations";
import { createAutopaySubscription } from "@/logic/autopay-creation";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const validation = autopaySchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json({ success: false, error: validation.error.issues[0]?.message }, { status: 400 });
        }
        const result = await createAutopaySubscription(validation.data);
        return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
        console.error("Error creating autopay subscription:", error);
        return NextResponse.json({ success: false, error: "We could not create your subscription. Please try again." }, { status: 500 });
    }
}
