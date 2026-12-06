import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { confirmPartnerPayment } from "@/lib/partner-payments";
const schema = z.object({ razorpay_order_id: z.string().max(100), razorpay_payment_id: z.string().max(100), razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/) });
export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment details." }, { status: 400 });
  try {
    const data = parsed.data;
    const application = await prisma.partnerApplication.findUnique({ where: { orderId: data.razorpay_order_id } });
    if (!application || !process.env.RAZORPAY_KEY_SECRET) return NextResponse.json({ error: "Unknown order." }, { status: 400 });
    const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${application.orderId}|${data.razorpay_payment_id}`).digest("hex");
    if (!timingSafeEqual(Buffer.from(expected), Buffer.from(data.razorpay_signature))) return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    if (!await confirmPartnerPayment(data.razorpay_payment_id)) return NextResponse.json({ error: "Payment is not yet captured. Please do not pay again; your listing will appear when payment is confirmed." }, { status: 409 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Partner verification failed", error);
    return NextResponse.json({ error: "Unable to confirm payment yet. Please do not pay again. Contact us with your payment ID if your listing does not appear." }, { status: 500 });
  }
}
