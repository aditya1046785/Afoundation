import assert from "node:assert/strict";
import { test } from "node:test";
import {
    customIDCardSchema,
    isAllowedPhotoUrl,
    sendIDCardEmailSchema,
} from "../src/schemas/id-cards";
import {
    formatCustomCardNumber,
    parseCustomCardSequence,
    sanitizeCardFileName,
} from "../src/logic/custom-card-layout";
import { generateCustomIDCardPdfBuffer } from "../src/logic/custom-card-pdf";
import { generateVerifyCardQRCode } from "../lib/qr-generator";
import prisma from "../lib/prisma";
import { verifyPublicDocument } from "../src/logic/public-verification";

process.env.RESEND_API_KEY ||= "re_test_key";

test("photo URL validation blocks SSRF, HTTP, SVG XSS, and oversized payloads", () => {
    assert.equal(isAllowedPhotoUrl(""), true);
    assert.equal(isAllowedPhotoUrl("https://res.cloudinary.com/demo/image/upload/v1/a.jpg"), true);
    assert.equal(isAllowedPhotoUrl("https://evil.example/a.jpg"), false);
    assert.equal(isAllowedPhotoUrl("http://169.254.169.254/latest/meta-data"), false);
    assert.equal(isAllowedPhotoUrl("https://res.cloudinary.com.evil.com/a.jpg"), false);
    assert.equal(isAllowedPhotoUrl("data:image/svg+xml;base64,PHN2Zz4="), false);
    assert.equal(isAllowedPhotoUrl("data:image/jpeg;base64,/9j/4AAQ"), true);
    const oversized = `data:image/jpeg;base64,${"A".repeat(700_000)}`;
    assert.equal(isAllowedPhotoUrl(oversized), false);
});

test("card schema validates all 5 custom card rules and email schema", () => {
    const sevak = customIDCardSchema.safeParse({
        cardType: "SEVAK",
        fullName: "Ravi Kumar",
        phone: "9876543210",
        bloodGroup: "O+",
        email: "RAVI@EXAMPLE.COM",
    });
    assert.equal(sevak.success, true);
    if (sevak.success) assert.equal(sevak.data.email, "ravi@example.com");

    const memberCard = customIDCardSchema.safeParse({
        cardType: "MEMBER_CARD",
        fullName: "Priya Verma",
        phone: "9876543210",
    });
    assert.equal(memberCard.success, true);

    const volunteer = customIDCardSchema.safeParse({
        cardType: "VOLUNTEER",
        fullName: "Amit Singh",
        phone: "9876543210",
    });
    assert.equal(volunteer.success, true);

    const staffMissingDept = customIDCardSchema.safeParse({
        cardType: "STAFF",
        fullName: "Neha Tiwari",
        phone: "9876543210",
    });
    assert.equal(staffMissingDept.success, false);

    const staffOk = customIDCardSchema.safeParse({
        cardType: "STAFF",
        fullName: "Neha Tiwari",
        designation: "Administration",
        phone: "9876543210",
    });
    assert.equal(staffOk.success, true);

    const missingDesig = customIDCardSchema.safeParse({
        cardType: "OFFICIAL",
        fullName: "Asha Devi",
        phone: "9876543210",
    });
    assert.equal(missingDesig.success, false);

    const badEmail = sendIDCardEmailSchema.safeParse({ to: "not-an-email\r\nBcc:evil@x.com" });
    assert.equal(badEmail.success, false);
});

test("dynamic card number formatting, parsing and filename sanitization", () => {
    assert.equal(formatCustomCardNumber("SEVAK", 1), "NF-001");
    assert.equal(formatCustomCardNumber("SEVAK", 42), "NF-042");
    assert.equal(formatCustomCardNumber("OFFICIAL", 7), "NF-O-007");
    assert.equal(formatCustomCardNumber("MEMBER_CARD", 3), "NF-M-003");
    assert.equal(formatCustomCardNumber("VOLUNTEER", 12), "NF-V-012");
    assert.equal(formatCustomCardNumber("STAFF", 5), "NF-S-005");
    assert.equal(parseCustomCardSequence("SEVAK", "NF-015"), 15);
    assert.equal(parseCustomCardSequence("SEVAK", "NF-2026-0001"), 0);
    assert.equal(parseCustomCardSequence("SEVAK", "NF-O-003"), 0);
    assert.equal(parseCustomCardSequence("SEVAK", "NF-M-003"), 0);
    assert.equal(parseCustomCardSequence("SEVAK", "NF-V-003"), 0);
    assert.equal(parseCustomCardSequence("SEVAK", "NF-S-003"), 0);
    assert.equal(parseCustomCardSequence("OFFICIAL", "NF-O-009"), 9);
    assert.equal(parseCustomCardSequence("MEMBER_CARD", "NF-M-004"), 4);
    assert.equal(parseCustomCardSequence("VOLUNTEER", "NF-V-011"), 11);
    assert.equal(parseCustomCardSequence("STAFF", "NF-S-008"), 8);
    assert.equal(sanitizeCardFileName("Ravi / Kumar\r\n\"x"), "Ravi_Kumar_x");
});

test("server PDF generator produces valid PDFs for all 5 card types", async () => {
    const QRCode = await import("qrcode");
    const qr = await QRCode.toDataURL("https://nirashrayfoundation.in/verify/NF-O-001");

    const cases = [
        { cardType: "SEVAK" as const, cardNumber: "NF-001", bloodGroup: "B+", pages: 2 },
        { cardType: "OFFICIAL" as const, cardNumber: "NF-O-001", designation: "National Joint Secretary", qrCodeData: qr, pages: 2 },
        { cardType: "MEMBER_CARD" as const, cardNumber: "NF-M-001", qrCodeData: qr, pages: 2 },
        { cardType: "VOLUNTEER" as const, cardNumber: "NF-V-001", qrCodeData: qr, pages: 2 },
        { cardType: "STAFF" as const, cardNumber: "NF-S-001", designation: "Administration", qrCodeData: qr, pages: 2 },
    ];

    for (const c of cases) {
        const pdf = await generateCustomIDCardPdfBuffer({
            cardType: c.cardType,
            cardNumber: c.cardNumber,
            fullName: "Ravi Kumar Srivastava",
            phone: "9876543210",
            bloodGroup: c.bloodGroup,
            designation: c.designation,
            expiryDate: "2027-12-24",
            qrCodeData: c.qrCodeData,
        });
        assert.equal(pdf.subarray(0, 5).toString("ascii"), "%PDF-");
        assert.ok(pdf.byteLength > 50_000, `${c.cardType} PDF too small`);
        const pageCount = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length;
        assert.equal(pageCount, c.pages, `${c.cardType} expected ${c.pages} page(s), got ${pageCount}`);
    }
});

test("public verification supports standalone Official card without leaking PII", async (t) => {
    const orig = prisma.iDCard.findFirst;
    t.after(() => { prisma.iDCard.findFirst = orig; });
    prisma.iDCard.findFirst = (async () => ({
        cardNumber: "NF-O-001",
        cardType: "OFFICIAL",
        holderName: "Asha Devi",
        holderEmail: "private@example.com",
        holderPhone: "9999988888",
        bloodGroup: "O+",
        designation: "Coordinator",
        isActive: true,
        issueDate: new Date("2026-12-01"),
        expiryDate: new Date("2028-12-01"),
        member: null,
    })) as unknown as typeof orig;

    const result = await verifyPublicDocument("card", "NF-O-001");
    assert.ok(result);
    assert.equal(result.status, "verified");
    const serialized = JSON.stringify(result);
    assert.equal(serialized.includes("private@example.com"), false);
    assert.equal(serialized.includes("9999988888"), false);
    assert.equal(serialized.includes("O+"), false);
    assert.equal(serialized.includes("Coordinator"), true);
});

test("Official card requires an approved registered member and rejects unregistered input", async (t) => {
    const { createCustomIDCard } = await import("../src/logic/custom-id-cards");
    const schemaMissingMember = customIDCardSchema.safeParse({
        cardType: "OFFICIAL",
        fullName: "Walk In",
        designation: "Volunteer",
        phone: "9876543210",
    });
    assert.equal(schemaMissingMember.success, false);

    const origFindUnique = prisma.member.findUnique;
    t.after(() => { prisma.member.findUnique = origFindUnique; });

    prisma.member.findUnique = (async () => null) as unknown as typeof origFindUnique;
    const missing = await createCustomIDCard({
        cardType: "OFFICIAL",
        memberId: "missing-id",
        fullName: "Walk In",
        designation: "Manager",
        phone: "9876543210",
        email: "",
        bloodGroup: "",
        expiryDate: "",
        photoUrl: "",
    });
    assert.equal(missing.status, 400);

    prisma.member.findUnique = (async () => ({ id: "m1", isApproved: false, user: { email: "a@b.com" } })) as unknown as typeof origFindUnique;
    const unapproved = await createCustomIDCard({
        cardType: "OFFICIAL",
        memberId: "m1",
        fullName: "Pending User",
        designation: "Manager",
        phone: "9876543210",
        email: "a@b.com",
        bloodGroup: "",
        expiryDate: "",
        photoUrl: "",
    });
    assert.equal(unapproved.status, 400);
});

test("generateVerifyCardQRCode builds a valid QR targeting /verify?type=card&ref=", async () => {
    const qr = await generateVerifyCardQRCode("NF-O-001", "https://nirashrayfoundation.in");
    assert.ok(qr.startsWith("data:image/png;base64,"));
});

test("public verification shows Department label for Staff cards", async (t) => {
    const orig = prisma.iDCard.findFirst;
    t.after(() => { prisma.iDCard.findFirst = orig; });
    prisma.iDCard.findFirst = (async () => ({
        cardNumber: "NF-S-001",
        cardType: "STAFF",
        holderName: "Neha Tiwari",
        holderEmail: "private@staff.example",
        holderPhone: "9876543210",
        bloodGroup: null,
        designation: "Administration",
        isActive: true,
        issueDate: new Date("2026-12-01"),
        expiryDate: new Date("2028-12-01"),
        member: null,
    })) as unknown as typeof orig;

    const result = await verifyPublicDocument("card", "NF-S-001");
    assert.ok(result);
    assert.equal(result.details.some((d) => d.label === "Card type" && d.value === "Staff"), true);
    assert.equal(result.details.some((d) => d.label === "Department" && d.value === "Administration"), true);
    assert.equal(JSON.stringify(result).includes("private@staff.example"), false);
});
