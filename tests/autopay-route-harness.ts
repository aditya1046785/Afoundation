import { createHmac, randomBytes } from "node:crypto";
import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";
import { makeAutopayMocks } from "./autopay-route-providers";
import type { AutopayScenario } from "./autopay-route-scenarios";

const testSecret = randomBytes(32).toString("hex");
const paths = {
    create: "src/app/api/autopay/create-subscription/route.ts",
    verify: "src/app/api/autopay/verify-subscription/route.ts",
    webhook: "src/app/api/autopay/webhook/route.ts",
};

function requestBody(scenario: AutopayScenario) {
    if (scenario.raw !== undefined) return scenario.raw;
    if (scenario.route !== "verify") return JSON.stringify(scenario.body);
    const body = scenario.body as Record<string, unknown> | null;
    if (!body || "razorpaySignature" in body) return JSON.stringify(body);
    let signature = createHmac("sha256", testSecret).update(`${body.razorpayPaymentId}|rzp_sub1`).digest("hex");
    if (scenario.signature === "invalid") signature = "0".repeat(64);
    if (scenario.signature === "short") signature = "aa";
    if (scenario.signature === "badhex") signature = "zz";
    if (scenario.signature === "uppercase") signature = signature.toUpperCase();
    if (scenario.signature === "trailing") signature += "zz";
    return JSON.stringify({ ...body, razorpaySignature: signature });
}

function autopayRequest(scenario: AutopayScenario) {
    const body = requestBody(scenario);
    const headers: Record<string, string> = {};
    if (scenario.route === "webhook" && scenario.signature !== "missing") {
        let signature = createHmac("sha256", testSecret).update(body).digest("hex");
        if (scenario.signature === "invalid") signature = "0".repeat(64);
        if (scenario.signature === "short") signature = "aa";
        if (scenario.signature === "uppercase") signature = signature.toUpperCase();
        if (scenario.signature === "trailing") signature += "zz";
        if (scenario.signature === "canonical") signature = createHmac("sha256", testSecret).update(JSON.stringify(JSON.parse(body))).digest("hex");
        headers["x-razorpay-signature"] = signature;
    }
    if (scenario.eventHeader) headers["x-razorpay-event-id"] = scenario.eventHeader;
    return new NextRequest("http://localhost/api/autopay", { method: "POST", body, headers });
}

export async function runAutopayScenario(scenario: AutopayScenario) {
    const calls: unknown[] = [];
    const previous = { key: process.env.RAZORPAY_KEY_SECRET, webhook: process.env.RAZORPAY_WEBHOOK_SECRET };
    process.env.RAZORPAY_KEY_SECRET = testSecret;
    process.env.RAZORPAY_WEBHOOK_SECRET = testSecret;
    if (scenario.secretMissing) { delete process.env.RAZORPAY_KEY_SECRET; delete process.env.RAZORPAY_WEBHOOK_SECRET; }
    const path = paths[scenario.route];
    try {
        const route = loadMemberRoute(path, makeAutopayMocks(scenario, calls));
        const response = await route.POST(autopayRequest(scenario));
        return JSON.parse(JSON.stringify({ status: response.status, body: await response.json(), calls }));
    } finally {
        restoreSecret("RAZORPAY_KEY_SECRET", previous.key);
        restoreSecret("RAZORPAY_WEBHOOK_SECRET", previous.webhook);
    }
}

function restoreSecret(name: string, value: string | undefined) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
}
