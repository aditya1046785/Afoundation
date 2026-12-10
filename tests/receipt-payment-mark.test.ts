import assert from "node:assert/strict";
import { test } from "node:test";
import { getReceiptPaymentMark } from "../lib/receipt-payment-mark";

test("online donations always mark UPI / Online", () => {
    assert.equal(getReceiptPaymentMark("ONLINE", null), "UPI_ONLINE");
    assert.equal(getReceiptPaymentMark("ONLINE", "CARD"), "UPI_ONLINE");
});

test("admin-entered receipts mark the selected payment mode", () => {
    for (const source of ["MANUAL", "OFFLINE"] as const) {
        assert.equal(getReceiptPaymentMark(source, "CASH"), "CASH");
        assert.equal(getReceiptPaymentMark(source, "UPI"), "UPI_ONLINE");
        assert.equal(getReceiptPaymentMark(source, "BANK_TRANSFER"), "BANK_TRANSFER");
        assert.equal(getReceiptPaymentMark(source, "CHEQUE"), "CHEQUE");
        assert.equal(getReceiptPaymentMark(source, "CARD"), "CARD");
        assert.equal(getReceiptPaymentMark(source, "OTHER"), "OTHER");
        assert.equal(getReceiptPaymentMark(source, null), null);
    }
});
