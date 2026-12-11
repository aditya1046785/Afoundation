import { NextRequest, NextResponse } from "next/server";
import { getClientIpAddress, recordRegistrationAttempt } from "@/lib/security";
import { registerAccount } from "@/logic/registration";

export async function POST(request: NextRequest) {
    const ipAddress = await getClientIpAddress();
    try {
        const result = await registerAccount(await request.json(), ipAddress);
        let status = 400;
        if (result.outcome === "created") status = 201;
        if (result.outcome === "rate_limited") status = 429;
        const headers: Record<string, string> = {};
        if (result.retryAfterSeconds !== undefined) headers["Retry-After"] = String(result.retryAfterSeconds);
        return NextResponse.json(result.body, { status, headers });
    } catch (error) {
        console.error("Register error:", error);
        await recordRegistrationAttempt({ ipAddress, outcome: "server_error" });
        return NextResponse.json({ success: false, error: "An error occurred during registration." }, { status: 500 });
    }
}
