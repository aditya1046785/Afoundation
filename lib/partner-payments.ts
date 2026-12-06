import prisma from "@/lib/prisma";
import razorpay from "@/lib/razorpay";
import { isPartnerPayment } from "@/lib/partners";
import { revalidatePath } from "next/cache";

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
  revalidatePath("/");
  revalidatePath("/admin/partners");
  return true;
}
