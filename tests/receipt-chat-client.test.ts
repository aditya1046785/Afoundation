import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildChatPollUrl,
  buildManualReceiptPayload,
  EMPTY_MANUAL_RECEIPT_FORM,
  mergeServerChatMessages,
  retainOptimisticMessages,
  sortChatMessages,
  validateDeleteAllReceipts,
  validateManualReceiptForm,
  type ChatMessage,
} from "../src/logic/receipt-chat-client";

test("manual receipt validation, payload building and delete-all confirmation", () => {
  assert.equal(validateManualReceiptForm(EMPTY_MANUAL_RECEIPT_FORM), "Donor name is required");
  assert.equal(
    validateManualReceiptForm({ ...EMPTY_MANUAL_RECEIPT_FORM, donorName: "Asha", donorEmail: "a@b.com", amount: "500", paymentMode: "UPI" }),
    "Transaction ID / reference is required for non-cash payments",
  );
  assert.equal(
    validateManualReceiptForm({ ...EMPTY_MANUAL_RECEIPT_FORM, donorName: "Asha", donorEmail: "a@b.com", amount: "500", paymentMode: "CASH" }),
    "Choose whether the donor wants the 80G benefit",
  );

  const validForm = {
    ...EMPTY_MANUAL_RECEIPT_FORM,
    donorName: " Asha ",
    donorEmail: " a@b.com ",
    amount: "1000",
    wants80G: true,
    donorPAN: "abcde1234f",
  };
  assert.equal(validateManualReceiptForm(validForm), null);
  const payload = buildManualReceiptPayload(validForm);
  assert.equal(payload.donorName, "Asha");
  assert.equal(payload.donorPAN, "ABCDE1234F");
  assert.equal(payload.amount, 1000);
  assert.equal(payload.wants80G, true);

  assert.equal(validateDeleteAllReceipts("", "DELETE ALL"), "Admin password is required");
  assert.equal(validateDeleteAllReceipts("secret", "delete"), "Type DELETE ALL to confirm");
  assert.equal(validateDeleteAllReceipts("secret", "DELETE ALL"), null);
});

test("chat polling URL, message sorting, optimistic merge and retention", () => {
  assert.equal(buildChatPollUrl(null), "/api/chat");
  assert.equal(
    buildChatPollUrl({ after: "2026-12-11T00:00:00.000Z", afterId: "m1" }),
    "/api/chat?after=2026-12-11T00%3A00%3A00.000Z&afterId=m1",
  );

  const map = new Map<string, ChatMessage>();
  map.set("c1", {
    id: "c1",
    clientId: "c1",
    sessionId: "s1",
    senderName: "Asha",
    senderRole: "MEMBER",
    content: "hi",
    createdAt: "2026-12-11T00:00:01.000Z",
    status: "pending",
  });
  map.set("c2", {
    id: "c2",
    clientId: "c2",
    sessionId: "s2",
    senderName: "Asha",
    senderRole: "MEMBER",
    content: "other",
    createdAt: "2026-12-11T00:00:02.000Z",
    status: "failed",
  });

  const retained = retainOptimisticMessages(map, "s1");
  assert.equal(retained.length, 1);
  assert.equal(retained[0].id, "c1");

  const nextCursor = mergeServerChatMessages(map, [
    {
      id: "srv-1",
      clientId: "c1",
      sessionId: "s1",
      senderName: "Asha",
      senderRole: "MEMBER",
      content: "hi",
      createdAt: "2026-12-11T00:00:03.000Z",
    },
  ]);
  assert.deepEqual(nextCursor, { after: "2026-12-11T00:00:03.000Z", afterId: "srv-1" });
  assert.equal(map.has("c1"), false);
  assert.equal(map.get("srv-1")?.status, "sent");

  const sorted = sortChatMessages([
    { id: "b", senderName: "A", senderRole: "MEMBER", content: "2", createdAt: "2026-12-11T00:00:00.000Z" },
    { id: "a", senderName: "A", senderRole: "MEMBER", content: "1", createdAt: "2026-12-11T00:00:00.000Z" },
  ]);
  assert.deepEqual(sorted.map((m) => m.id), ["a", "b"]);
});
