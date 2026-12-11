import { NextRequest, NextResponse } from "next/server";
import { partnerVerifySchema } from "@/types/partners";
import { verifyPartnerPayment } from "@/logic/partner-payments";

export async function POST(request: NextRequest) {
  const parsed = partnerVerifySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment details." }, { status: 400 });
  }
  try {
    const result = await verifyPartnerPayment(parsed.data);
    return NextResponse.json(result.body, result.status ? { status: result.status } : undefined);
  } catch (error) {
    console.error("Partner verification failed", error);
    return NextResponse.json(
      { error: "Unable to confirm payment yet. Please do not pay again. Contact us with your payment ID if your listing does not appear." },
      { status: 500 },
    );
  }
}
