import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

type Scenario = { role?: string; missing?: boolean; approved?: boolean; emailSent?: boolean };

function setup(scenario: Scenario = {}) {
    const calls: string[] = [];
    const member = { id: "m1", memberId: "NF-2026-0001", isApproved: scenario.approved !== false,
        user: { name: "Person", email: "person@example.com" } };
    const record = (name: string, value: unknown) => async () => { calls.push(name); return value; };
    const db = {
        member: { findUnique: record("member.findUnique", scenario.missing ? null : member) },
        certificate: { count: record("certificate.count", 3), findMany: record("certificate.findMany", []),
            create: record("certificate.create", { id: "cert1" }) },
        iDCard: { findMany: record("iDCard.findMany", []), updateMany: record("iDCard.updateMany", { count: 1 }),
            count: record("iDCard.count", 2), create: record("iDCard.create", { id: "card1" }) },
    };
    const mocks = {
        "@/lib/prisma": { __esModule: true, default: db },
        "@/lib/auth": { auth: async () => ({ user: { id: "u1", role: scenario.role || "ADMIN" } }) },
        "@/lib/qr-generator": { generateCertificateQRCode: record("certificate.qr", "cert-qr"),
            generateMemberQRCode: record("card.qr", "card-qr") },
        "@/lib/email": { sendCertificateIssuedEmail: record("certificate.email", scenario.emailSent !== false),
            sendIDCardIssuedEmail: record("card.email", scenario.emailSent !== false) },
    };
    return { calls, mocks };
}

async function post(path: string, body: unknown, scenario: Scenario = {}) {
    const { calls, mocks } = setup(scenario);
    const route = loadMemberRoute(path, mocks);
    const request = new NextRequest("http://localhost/api/issue", { method: "POST", body: JSON.stringify(body) });
    const response = await route.POST(request);
    return { calls, status: response.status, body: await response.json() };
}

test("issued certificate counts, creates, then emails; download only counts", async () => {
    const issued = await post("src/app/api/certificates/route.ts", {
        memberId: "m1", type: "MEMBERSHIP", title: "Member award", issuedBy: "Admin",
    });
    assert.equal(issued.status, 201);
    assert.equal(issued.body.emailSent, true);
    assert.deepEqual(issued.calls, ["member.findUnique", "certificate.count", "certificate.qr",
        "certificate.create", "certificate.email"]);
    const download = await post("src/app/api/generate-certificate/route.ts", { memberId: "m1" });
    assert.equal(download.status, 200);
    assert.equal(download.body.data.memberName, "Person");
    assert.deepEqual(download.calls, ["member.findUnique", "certificate.count"]);
});

test("member card issuance checks approval before deactivation and emails after creation", async () => {
    const issued = await post("src/app/api/id-cards/route.ts", {}, { role: "MEMBER" });
    assert.equal(issued.status, 201);
    assert.deepEqual(issued.calls, ["member.findUnique", "member.findUnique", "iDCard.updateMany",
        "iDCard.count", "card.qr", "iDCard.create", "card.email"]);
    const blocked = await post("src/app/api/id-cards/route.ts", {}, { role: "MEMBER", approved: false });
    assert.equal(blocked.status, 403);
    assert.deepEqual(blocked.calls, ["member.findUnique"]);
});
