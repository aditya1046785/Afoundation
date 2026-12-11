import assert from "node:assert/strict";
import { test } from "node:test";
import { receiptEmailData, receiptPdfData, type ReceiptDocument } from "../src/logic/receipt-document";

const donation = {
    receiptNumber: "DON-2026-00001", donorName: "Donor", donorEmail: "donor@example.com",
    donorPhone: null, donorPAN: null, wants80G: null, amount: 100,
    purpose: null, source: "MANUAL", paymentMode: "CASH", paymentReference: null,
    razorpayPaymentId: null, razorpayOrderId: null,
    paidAt: null, createdAt: new Date("2026-12-11T10:00:00Z"),
} as ReceiptDocument;

test("PDF and email mapping retain different missing-value defaults", () => {
    const download = receiptPdfData(donation, false);
    const attachment = receiptPdfData(donation, true);
    const email = receiptEmailData(donation);
    assert.equal(download.purpose, null);
    assert.equal(download.transactionId, null);
    assert.equal(download.wants80G, false);
    assert.equal(attachment.purpose, "General Donation");
    assert.equal(attachment.transactionId, "MANUAL-DON-2026-00001");
    assert.equal(email.transactionId, attachment.transactionId);
    assert.equal(email.date, "2026-12-11T10:00:00.000Z");
});

test("reference and paid date take precedence for both document paths", () => {
    const paid = { ...donation, paymentReference: "bank-ref", razorpayPaymentId: "pay-id",
        purpose: "School", paidAt: new Date("2026-12-12T10:00:00Z"), wants80G: true };
    assert.equal(receiptPdfData(paid, false).transactionId, "bank-ref");
    assert.equal(receiptPdfData(paid, true).purpose, "School");
    assert.equal(receiptEmailData(paid).date, "2026-12-12T10:00:00.000Z");
    assert.equal(receiptEmailData(paid).wants80G, true);
});
