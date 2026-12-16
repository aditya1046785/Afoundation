import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";
import type { DonationScenario } from "./donation-route-scenarios";

const paths = {
    list: "src/app/api/donations/route.ts",
    order: "src/app/api/donations/create-order/route.ts",
    verify: "src/app/api/donations/verify/route.ts",
};

function makeDonationDatabase(scenario: DonationScenario, record: ReturnType<typeof makeRecorder>) {
    const member = { id: "member1" };
    let referrer = null;
    if (scenario.referral === "self") referrer = member;
    if (scenario.referral === "other") referrer = { id: "referrer1" };
    let paidAt: Date | null = new Date("2026-12-11T00:00:00.000Z");
    if (scenario.paidAt === false) paidAt = null;
    const donation = {
        id: "donation1", amount: 100, donorEmail: "donor@example.com", donorName: "Donor",
        receiptNumber: "DON-TEST-1", purpose: "", notes: scenario.notes ?? null,
        status: scenario.status || "PENDING", paidAt, wants80G: true,
    };
    const db = {
        $queryRaw: async () => { await record("receipt.sequence", undefined)(undefined); return [{ serial: BigInt(8) }]; },
        member: { findFirst: record("member.findFirst", scenario.member === false ? null : member), findUnique: record("member.findUnique", referrer) },
        event: { findFirst: record("event.findFirst", scenario.event === false ? null : { id: "event1", title: "Event", minimumDonation: 50 }) },
        crowdfundingCampaign: {
            findFirst: record("crowdfundingCampaign.findFirst", scenario.campaign === false ? null : { id: "campaign1", title: "Campaign title" }),
            update: record("crowdfundingCampaign.update", {}),
        },
        donation: {
            findMany: record("donation.findMany", [donation]), count: record("donation.count", 7),
            create: record("donation.create", { id: "donation1" }), findFirst: record("donation.findFirst", scenario.missing ? null : donation),
            updateMany: record("donation.updateMany", { count: scenario.count ?? 1 }),
            findUnique: record("donation.findUnique", scenario.updatedMissing ? null : donation),
        },
        $transaction: async (work: (tx: unknown) => Promise<unknown>) => {
            await record("transaction", undefined)(undefined);
            return work(db);
        },
    };
    return db;
}

function makeRecorder(scenario: DonationScenario, calls: unknown[]) {
    return (name: string, value: unknown) => async (args: unknown) => {
        calls.push({ name, args });
        if (scenario.failure === name) throw new Error(`failed ${name}`);
        return value;
    };
}

function makeDonationMocks(scenario: DonationScenario, calls: unknown[]) {
    const record = makeRecorder(scenario, calls);
    return {
        "@/lib/prisma": { __esModule: true, default: makeDonationDatabase(scenario, record) },
        "@/lib/auth": { auth: async () => {
            if (scenario.role === null) return null;
            return { user: { id: "user1", role: scenario.role || "ADMIN" } };
        } },
        "@/lib/services/member-access": { getApprovedMember: record("approvedMember", scenario.approved === false ? null : { id: "member1" }) },
        "@/lib/utils": { generateReceiptNumber: (count: number) => {
            calls.push({ name: "receipt", args: count }); return "DON-TEST-1";
        } },
        "@/lib/razorpay": {
            __esModule: true, default: { orders: { create: record("order", { id: "order1", amount: 10000, currency: "INR" }) } },
            verifyRazorpaySignature: (...args: unknown[]) => {
                calls.push({ name: "signature", args });
                if (scenario.failure === "signature") throw new Error("failed signature");
                return scenario.signature !== false;
            },
        },
        "@/lib/email": { sendDonationReceiptEmail: (...args: unknown[]) => record("email", scenario.emailSent !== false)(args) },
    };
}

export async function runDonationScenario(scenario: DonationScenario) {
    const calls: unknown[] = [];
    const mocks = makeDonationMocks(scenario, calls);
    const path = paths[scenario.route];
    const route = loadMemberRoute(path, mocks);
    const request = donationRequest(scenario);
    try {
        let response;
        if (scenario.route === "list") response = await route.GET(request);
        else response = await route.POST(request);
        return JSON.parse(JSON.stringify({ status: response.status, body: await response.json(), calls }));
    } catch (error) {
        return JSON.parse(JSON.stringify({ thrown: (error as Error).message, calls }));
    }
}

function donationRequest(scenario: DonationScenario) {
    let method = "POST";
    let body: string | undefined = JSON.stringify(scenario.body ?? {});
    if (scenario.body === null) body = "null";
    if (scenario.malformed) body = "{";
    if (scenario.route === "list") { method = "GET"; body = undefined; }
    return new NextRequest(`http://localhost/api/donations${scenario.query || ""}`, { method, body });
}
