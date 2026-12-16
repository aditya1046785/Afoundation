import { NextRequest, NextResponse } from "next/server";
import { sendTestEmail } from "@/logic/test-email";

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "test") return new NextResponse(null, { status: 404 });
  try {
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { success: false, error: "RESEND_API_KEY is not configured." },
        { status: 500 },
      );
    }

    const body = await request.json().catch(() => ({}));
    const to = String(body.to || "").trim();
    const subject = String(body.subject || "Nirashray Foundation email test");
    const name = String(body.name || "Test User").trim();

    if (!to) {
      return NextResponse.json(
        { success: false, error: "Recipient email is required." },
        { status: 400 },
      );
    }

    const result = await sendTestEmail({ to, subject, name });
    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Test email failed:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
