import assert from "node:assert/strict";
import { test } from "node:test";
import type { AutopaySubscription } from "@prisma/client";
import type { QueryDb } from "../src/types/logic";
import { findSubscriptionPayment, toSubscriptionDonation } from "../src/logic/autopay";

test("recurring donation mapping preserves callback/webhook differences and legacy tax nulls", () => {
    const sub = {
        id: "sub1", amount: 100, donorName: "Donor", donorEmail: "d@example.com",
        donorPhone: null, donorPAN: "ABCDE1234F", wants80G: null, purpose: null,
        message: null, memberId: null, referrerMemberId: "m1", referralCodeUsed: "NF-2026-0001",
        frequency: "WEEKLY", paymentsMade: 3,
    } as unknown as AutopaySubscription;
    const input = { subscription: sub, paymentId: "pay1", receiptNumber: "DON-2026-00001", paidAt: new Date() };
    const callback = toSubscriptionDonation({ ...input, mode: "callback" });
    const webhook = toSubscriptionDonation({ ...input, mode: "webhook" });
    assert.equal(callback.purpose, "Autopay Recurring Donation");
    assert.equal(callback.notes, "Autopay subscription #sub1");
    assert.equal(webhook.purpose, "Autopay weekly donation");
    assert.equal(webhook.notes, "Autopay subscription #sub1 - Payment #4");
    assert.equal(callback.wants80G, true);
    assert.deepEqual({ ...webhook, purpose: callback.purpose, notes: callback.notes }, callback);
    assert.equal(callback.referrerMemberId, "m1");
    assert.equal(callback.paidAt, input.paidAt);
    sub.wants80G = false;
    sub.purpose = "Custom purpose";
    assert.equal(toSubscriptionDonation({ ...input, mode: "webhook" }).wants80G, false);
    assert.equal(toSubscriptionDonation({ ...input, mode: "callback" }).purpose, "Custom purpose");
    assert.equal(sub.paymentsMade, 3);
});

test("payment duplicate lookup returns the existing record without writes", async () => {
    const db = { donation: { findFirst: async (args: unknown) => {
        assert.deepEqual(args, { where: { razorpayPaymentId: "pay1" }, select: { id: true } });
        return { id: "don1" };
    } } } as unknown as QueryDb;
    assert.deepEqual(await findSubscriptionPayment(db, "pay1"), { id: "don1" });
});
