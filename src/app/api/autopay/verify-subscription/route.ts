import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import crypto from "node:crypto";

// POST — Verify autopay subscription payment
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { subscriptionId, razorpayPaymentId, razorpaySignature } = body;

        if (![subscriptionId, razorpayPaymentId, razorpaySignature].every((value) => typeof value === "string" && value.length > 0)) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Fetch the subscription from database
        const subscription = await prisma.autopaySubscription.findUnique({
            where: { id: subscriptionId },
        });

        if (!subscription) {
            return NextResponse.json(
                { success: false, error: "Subscription not found" },
                { status: 404 }
            );
        }

        const secret = process.env.RAZORPAY_KEY_SECRET;
        if (!secret || !subscription.razorpaySubscriptionId) {
            console.error("Missing Razorpay subscription verification configuration");
            return NextResponse.json({ success: false, error: "Could not verify subscription" }, { status: 500 });
        }
        const expectedSignature = crypto.createHmac("sha256", secret)
            .update(`${razorpayPaymentId}|${subscription.razorpaySubscriptionId}`)
            .digest("hex");
        const expected = Buffer.from(expectedSignature, "hex");
        const received = Buffer.from(razorpaySignature, "hex");
        if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
            return NextResponse.json({ success: false, error: "Invalid payment signature" }, { status: 400 });
        }

        const existingDonation = await prisma.donation.findFirst({ where: { razorpayPaymentId }, select: { id: true } });
        if (existingDonation) return NextResponse.json({ success: true, data: { subscriptionId, status: subscription.status } });

        // Update subscription status to ACTIVE if not already
        const updatedSubscription = await prisma.autopaySubscription.update({
            where: { id: subscriptionId },
            data: {
                status: "ACTIVE",
                paymentsMade: {
                    increment: 1,
                },
                lastPaymentDate: new Date(),
                totalAmountCollected: {
                    increment: subscription.amount,
                },
            },
        });

        console.log("Subscription verified and updated:", updatedSubscription);

        // Also create a Donation record for tracking
        const donationCount = await prisma.donation.count();
        const { generateReceiptNumber } = await import("@/lib/utils");
        const receiptNumber = generateReceiptNumber(donationCount);

        const donation = await prisma.donation.create({
            data: {
                amount: subscription.amount,
                currency: "INR",
                source: "ONLINE",
                donorName: subscription.donorName,
                donorEmail: subscription.donorEmail,
                donorPhone: subscription.donorPhone,
                donorPAN: subscription.donorPAN,
                wants80G: subscription.wants80G ?? Boolean(subscription.donorPAN),
                purpose: subscription.purpose || "Autopay Recurring Donation",
                message: subscription.message,
                memberId: subscription.memberId,
                referrerMemberId: subscription.referrerMemberId,
                referralCodeUsed: subscription.referralCodeUsed,
                razorpayPaymentId,
                status: "COMPLETED",
                paidAt: new Date(),
                receiptNumber,
                notes: `Autopay subscription #${subscriptionId}`,
            },
        });

        console.log("Donation record created for autopay:", donation);

        return NextResponse.json({
            success: true,
            data: {
                subscriptionId: updatedSubscription.id,
                status: updatedSubscription.status,
                message: "Subscription activated successfully",
            },
        });
    } catch (error) {
        console.error("Error verifying autopay subscription:", error);
        return NextResponse.json(
            { success: false, error: "Could not verify subscription. Please contact support if you were charged." },
            { status: 500 }
        );
    }
}
