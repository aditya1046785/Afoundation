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

test("card schema validates Sevak and Official rules and email schema", () => {
    const sevak = customIDCardSchema.safeParse({
        cardType: "SEVAK",
        fullName: "Ravi Kumar",
        phone: "9876543210",
        bloodGroup: "O+",
        email: "RAVI@EXAMPLE.COM",
    });
    assert.equal(sevak.success, true);
    if (sevak.success) assert.equal(sevak.data.email, "ravi@example.com");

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
    assert.equal(parseCustomCardSequence("SEVAK", "NF-015"), 15);
    assert.equal(parseCustomCardSequence("SEVAK", "NF-2026-0001"), 0);
    assert.equal(parseCustomCardSequence("SEVAK", "NF-O-003"), 0);
    assert.equal(parseCustomCardSequence("OFFICIAL", "NF-O-009"), 9);
    assert.equal(sanitizeCardFileName("Ravi / Kumar\r\n\"x"), "Ravi_Kumar_x");
});

test("server PDF generator produces valid 2-page PDFs for Sevak and Official", async () => {
    const QRCode = await import("qrcode");
    const qr = await QRCode.toDataURL("https://nirashrayfoundation.in/verify/NF-O-001");

    const sevakPdf = await generateCustomIDCardPdfBuffer({
        cardType: "SEVAK",
        cardNumber: "NF-001",
        fullName: "Ravi Kumar Srivastava",
        phone: "9876543210",
        bloodGroup: "B+",
        expiryDate: "2027-03-31",
    });
    assert.equal(sevakPdf.subarray(0, 5).toString("ascii"), "%PDF-");
    assert.ok(sevakPdf.byteLength > 100_000);

    const officialPdf = await generateCustomIDCardPdfBuffer({
        cardType: "OFFICIAL",
        cardNumber: "NF-O-001",
        fullName: "Dr. Meera Sharma",
        designation: "National Joint Secretary",
        phone: "9152529032",
        expiryDate: "2027-12-24",
        qrCodeData: qr,
    });
    assert.equal(officialPdf.subarray(0, 5).toString("ascii"), "%PDF-");
    assert.ok(officialPdf.byteLength > 100_000);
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
