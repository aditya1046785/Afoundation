import { v2 as cloudinary } from "cloudinary";
import prisma from "@/lib/prisma";
import razorpay from "@/lib/razorpay";
import { PARTNER_AMOUNT } from "@/lib/partners";
import { checkRegistrationRateLimit, getClientIpAddress, recordRegistrationAttempt } from "@/lib/security";
import { invalidatePartnerListings } from "@/logic/partners";
import type { PartnerApplicationInput, PartnerApplicationStatus, PartnerResult } from "@/types/partners";

export async function checkPartnerApplicationLimit() {
  const ipAddress = await getClientIpAddress();
  const limit = await checkRegistrationRateLimit(ipAddress);
  return { ipAddress, blocked: limit.blocked };
}

async function uploadPartnerLogo(logo: File): Promise<string> {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  const base64 = Buffer.from(await logo.arrayBuffer()).toString("base64");
  const uploaded = await cloudinary.uploader.upload(`data:${logo.type};base64,${base64}`, {
    folder: "nirashray/partners",
    resource_type: "image",
    allowed_formats: ["png", "jpg", "webp"],
    transformation: [{ width: 600, height: 600, crop: "limit" }],
  });
  return uploaded.secure_url;
}

export async function submitPartnerApplication(
  data: PartnerApplicationInput,
  logo: File,
  ipAddress: string,
): Promise<PartnerResult> {
  if (data.mode === "PAID" && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)) {
    return { status: 503, body: { error: "Payments are unavailable. Please submit a partnership request instead." } };
  }
  await recordRegistrationAttempt({ ipAddress, outcome: "success" });
  const src = await uploadPartnerLogo(logo);
  const status = data.mode === "PAID" ? "AWAITING_PAYMENT" : "PENDING";
  const application = await prisma.partnerApplication.create({ data: { ...data, src, status } });
  if (application.mode === "REQUEST") {
    return { body: { success: true } };
  }
  const order = await razorpay.orders.create({
    amount: PARTNER_AMOUNT,
    currency: "INR",
    receipt: application.id,
    notes: { purpose: "partnership", applicationId: application.id },
  });
  await prisma.partnerApplication.update({ where: { id: application.id }, data: { orderId: order.id } });
  return { body: { success: true, orderId: order.id, key: process.env.RAZORPAY_KEY_ID, amount: PARTNER_AMOUNT } };
}

export async function updatePartnerApplicationStatus(
  id: string,
  status: PartnerApplicationStatus,
): Promise<PartnerResult> {
  // Paid companies can be hidden, but cannot bypass payment through approval.
  let where: { id: string; status: string; mode?: string };
  if (status === "HIDDEN") {
    where = { id, status: "APPROVED" };
  } else {
    where = { id, mode: "REQUEST", status: "PENDING" };
  }
  const result = await prisma.partnerApplication.updateMany({ where, data: { status } });
  if (!result.count) {
    return { status: 409, body: { error: "This application has already changed. Refresh and try again." } };
  }
  invalidatePartnerListings();
  return { body: { success: true } };
}
