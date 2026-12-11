import { createHmac, timingSafeEqual } from "node:crypto";
import prisma from "@/lib/prisma";
import razorpay from "@/lib/razorpay";
import { isPartnerPayment } from "@/lib/partners";
import { invalidatePartnerListings } from "@/logic/partners";
import type { PartnerResult, PartnerVerifyInput } from "@/types/partners";

// Both checkout verification and webhook recovery use this idempotent transition.
export async function confirmPartnerPayment(paymentId: string) {
  const payment = await razorpay.payments.fetch(paymentId);
  if (!payment.order_id) return false;
  const application = await prisma.partnerApplication.findUnique({ where: { orderId: payment.order_id } });
  if (!application || application.mode !== "PAID" || !isPartnerPayment(payment, application.orderId!)) return false;
  await prisma.partnerApplication.updateMany({
    where: { id: application.id, status: "AWAITING_PAYMENT", paymentId: null },
    data: { status: "APPROVED", paymentId, paidAt: new Date() },
  });
  invalidatePartnerListings();
  return true;
}

export async function verifyPartnerPayment(input: PartnerVerifyInput): Promise<PartnerResult> {
  const application = await prisma.partnerApplication.findUnique({ where: { orderId: input.razorpay_order_id } });
  if (!application || !process.env.RAZORPAY_KEY_SECRET) {
    return { status: 400, body: { error: "Unknown order." } };
  }
  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${application.orderId}|${input.razorpay_payment_id}`)
    .digest("hex");
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(input.razorpay_signature))) {
    return { status: 400, body: { error: "Invalid payment signature." } };
  }
  const confirmed = await confirmPartnerPayment(input.razorpay_payment_id);
  if (!confirmed) {
    return {
      status: 409,
      body: { error: "Payment is not yet captured. Please do not pay again; your listing will appear when payment is confirmed." },
    };
  }
  return { status: 200, body: { success: true } };
}
