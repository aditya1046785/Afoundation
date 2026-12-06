import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import prisma from "@/lib/prisma";
import razorpay from "@/lib/razorpay";
import { PARTNER_AMOUNT, partnerApplicationSchema } from "@/lib/partners";
import { checkRegistrationRateLimit, getClientIpAddress, recordRegistrationAttempt } from "@/lib/security";

export async function POST(request: NextRequest) {
  try {
    if (Number(request.headers.get("content-length")) > 3 * 1024 * 1024) return NextResponse.json({ error: "Logo must be under 2 MB." }, { status: 413 });
    const ipAddress = await getClientIpAddress();
    if ((await checkRegistrationRateLimit(ipAddress)).blocked) return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
    const form = await request.formData();
    const parsed = partnerApplicationSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    const logo = form.get("logo");
    if (!(logo instanceof File) || !logo.size || logo.size > 2 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(logo.type)) {
      return NextResponse.json({ error: "Upload a PNG, JPG or WebP logo under 2 MB." }, { status: 400 });
    }
    if (parsed.data.mode === "PAID" && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)) return NextResponse.json({ error: "Payments are unavailable. Please submit a partnership request instead." }, { status: 503 });
    await recordRegistrationAttempt({ ipAddress, outcome: "success" });
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    const uploaded = await cloudinary.uploader.upload(`data:${logo.type};base64,${Buffer.from(await logo.arrayBuffer()).toString("base64")}`, {
      folder: "nirashray/partners", resource_type: "image", allowed_formats: ["png", "jpg", "webp"],
      transformation: [{ width: 600, height: 600, crop: "limit" }],
    });
    const application = await prisma.partnerApplication.create({ data: { ...parsed.data, src: uploaded.secure_url, status: parsed.data.mode === "PAID" ? "AWAITING_PAYMENT" : "PENDING" } });
    if (application.mode === "REQUEST") return NextResponse.json({ success: true });
    const order = await razorpay.orders.create({ amount: PARTNER_AMOUNT, currency: "INR", receipt: application.id, notes: { purpose: "partnership", applicationId: application.id } });
    await prisma.partnerApplication.update({ where: { id: application.id }, data: { orderId: order.id } });
    return NextResponse.json({ success: true, orderId: order.id, key: process.env.RAZORPAY_KEY_ID, amount: PARTNER_AMOUNT });
  } catch (error) {
    console.error("Partner application failed", error);
    return NextResponse.json({ error: "Unable to submit your application. Please try again." }, { status: 500 });
  }
}
