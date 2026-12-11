import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildOfflineCardQrPayload,
  getIDCardPreviewDimensions,
  ID_CARD_GEOMETRY,
  sanitizeIntMonths,
} from "../src/logic/id-card-export";
import { buildMemberUpdatePayload, toEditMemberForm, type MemberDetails } from "../src/types/members-ui";

test("ID_CARD_GEOMETRY and getIDCardPreviewDimensions preserve exact export geometry", () => {
  assert.deepEqual(ID_CARD_GEOMETRY, {
    CARD_W: 591,
    CARD_H: 1004,
    GAP: 28,
    COMBINED_W: 1210,
    MAX_W: 680,
  });

  const dims = getIDCardPreviewDimensions();
  const expectedScale = 680 / 1210;
  assert.equal(dims.scale, expectedScale);
  assert.equal(dims.previewW, 680);
  assert.equal(dims.previewH, Math.round(1004 * expectedScale));
  assert.equal(dims.cardScaledW, Math.round(591 * expectedScale));
  assert.equal(dims.gapScaledW, Math.round(28 * expectedScale));
});

test("sanitizeIntMonths and buildOfflineCardQrPayload preserve offline card defaults", () => {
  assert.equal(sanitizeIntMonths("2026-01-01", "2027-01-01"), 12);
  assert.equal(sanitizeIntMonths("2026-01-01", "2026-01-01"), 12);
  assert.equal(sanitizeIntMonths("2026-01-01", "2026-04-01"), 3);

  const payload = JSON.parse(buildOfflineCardQrPayload("NF 01", "Asha", "CARD-1", "https://example.org"));
  assert.deepEqual(payload, {
    type: "OFFLINE_MEMBER_CARD",
    id: "NF 01",
    name: "Asha",
    cardNo: "CARD-1",
    url: "https://example.org/verify/NF%2001",
  });
});

test("toEditMemberForm and buildMemberUpdatePayload preserve date slicing and optional trimming", () => {
  const member = {
    id: "m1",
    memberId: "NF-1",
    membershipType: "LIFETIME",
    isApproved: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    fatherName: null,
    dateOfBirth: "1995-05-10T00:00:00.000Z",
    gender: "Female",
    address: "  12 Main St  ",
    city: null,
    state: null,
    pincode: null,
    aadharNumber: null,
    occupation: null,
    joinDate: "2026-01-01T00:00:00.000Z",
    expiryDate: null,
    user: { id: "u1", name: "Asha", email: "a@example.com", phone: " 99999 ", position: "", isActive: true, createdAt: "2026-01-01T00:00:00.000Z" },
    donations: [],
    certificates: [],
    idCards: [],
  } as MemberDetails;

  const form = toEditMemberForm(member);
  assert.equal(form.dateOfBirth, "1995-05-10");
  assert.equal(form.gender, "Female");
  const payload = buildMemberUpdatePayload(form);
  assert.equal(payload.phone, "99999");
  assert.equal(payload.position, undefined);
  assert.equal(payload.address, "12 Main St");
  assert.equal(payload.membershipType, "LIFETIME");
});
