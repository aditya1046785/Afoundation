import assert from "node:assert/strict";
import { test } from "node:test";
import { render } from "@react-email/render";
import { donationSchema, autopaySchema, manualDonationSchema } from "../lib/validations";
import { DonationReceiptEmail } from "../src/emails/DonationReceipt";

const donor = { amount: 1000, donorName: "Test Donor", donorEmail: "donor@example.com" };

test("one-time and recurring donations require a valid PAN only when 80G is requested", () => {
    for (const [schema, extra] of [
        [donationSchema, {}],
        [autopaySchema, { frequency: "MONTHLY" }],
    ] as const) {
        const input = { ...donor, ...extra };
        assert.equal(schema.safeParse({ ...input, wants80G: false }).success, true);
        assert.equal(schema.safeParse({ ...input, wants80G: false, donorPAN: "" }).success, true);
        assert.equal(schema.safeParse({ ...input, wants80G: true }).success, false);
        assert.equal(schema.safeParse({ ...input, wants80G: true, donorPAN: "ABC" }).success, false);
        assert.equal(schema.safeParse({ ...input, wants80G: true, donorPAN: "abcde1234f" }).success, true);
        assert.equal(schema.safeParse(input).success, false);
    }
});

test("manual receipts also enforce PAN for an 80G request", () => {
    const input = { ...donor, paymentMode: "CASH" };
    assert.equal(manualDonationSchema.safeParse(input).success, false);
    assert.equal(manualDonationSchema.safeParse({ ...input, wants80G: false }).success, true);
    assert.equal(manualDonationSchema.safeParse({ ...input, wants80G: true }).success, false);
    assert.equal(manualDonationSchema.safeParse({ ...input, wants80G: true, donorPAN: "ABCDE1234F" }).success, true);
});

test("receipt email claims 80G eligibility only for donors who requested it", async () => {
    const details = {
        donorName: "Test Donor", amount: 1000, receiptNumber: "DON-TEST-1",
        purpose: "General", date: "2026-12-10", transactionId: "pay_test",
    };
    const regular = await render(DonationReceiptEmail({ ...details, wants80G: false }));
    const tax = await render(DonationReceiptEmail({ ...details, wants80G: true }));
    assert.equal(regular.includes("eligible for tax exemption"), false);
    assert.equal(tax.includes("eligible for tax exemption"), true);
});
