import type { AutopayScenario } from "./autopay-route-scenarios";

export function makeAutopayRecorder(scenario: AutopayScenario, calls: unknown[]) {
    return async (name: string, args?: unknown) => {
        calls.push({ name, args });
        if (scenario.failure === name) throw scenario.error || new Error(`failed ${name}`);
    };
}
export type AutopayRecorder = ReturnType<typeof makeAutopayRecorder>;

function subscriptionRow(scenario: AutopayScenario) {
    if (scenario.subscription === null) return null;
    return {
        id: "sub1", razorpaySubscriptionId: "rzp_sub1", donorName: "Donor", donorEmail: "donor@example.com",
        donorPhone: null, donorPAN: null, wants80G: false, amount: 100.25, frequency: "MONTHLY",
        purpose: null, message: null, memberId: "member1", referrerMemberId: "ref1", referralCodeUsed: "NF-REF",
        status: "ACTIVE", paymentsMade: 2, ...scenario.subscription,
    };
}

export function makeAutopayDatabase(scenario: AutopayScenario, record: AutopayRecorder) {
    const row = subscriptionRow(scenario);
    const result = (name: string, value: unknown) => async (args?: unknown) => { await record(name, args); return value; };
    let lookups = 0;
    const db = {
        $queryRaw: async () => { await record("receipt.sequence"); return [{ serial: BigInt(8) }]; },
        autopaySubscription: {
            findUnique: result("autopaySubscription.findUnique", row),
            findFirst: async (args: unknown) => {
                await record("autopaySubscription.findFirst", args); lookups++;
                if (scenario.route !== "create") return row;
                if (scenario.storedCustomer || (lookups > 1 && scenario.fallbackCustomer)) return { razorpayCustomerId: "stored_customer" };
                return null;
            },
            create: result("autopaySubscription.create", { id: "sub1" }), update: result("autopaySubscription.update", { id: "sub1", status: "ACTIVE" }),
            updateMany: result("autopaySubscription.updateMany", { count: scenario.count ?? 1 }),
        },
        member: { findFirst: result("member.findFirst", scenario.member === false ? null : { id: "member1" }),
            findUnique: result("member.findUnique", scenario.referral === false ? null : { id: "member1" }) },
        donation: { findFirst: result("donation.findFirst", scenario.duplicate ? { id: "existing_donation" } : null),
            count: result("donation.count", 7), create: result("donation.create", { id: "donation1" }) },
        webhookEvent: { findUnique: result("webhookEvent.findUnique", scenario.duplicateEvent ? { id: "existing_event" } : null),
            create: result("webhookEvent.create", { id: "event1" }) },
        $transaction: async (work: (tx: unknown) => Promise<unknown>) => {
            await record("transaction");
            const value = await work(db);
            await record("commit");
            return value;
        },
    };
    return db;
}

function providerMethod(name: string, value: unknown, scenario: AutopayScenario, record: AutopayRecorder) {
    const method = function (this: Record<string, unknown>, input: unknown, callback: (error: unknown, result?: unknown) => void) {
        record(name, { input, correctContext: Object.values(this).includes(method) }).then(() => {
            if (name === "customers.create" && scenario.customerError) return callback({ error: { description: scenario.customerError } });
            callback(null, value);
        }, callback);
    };
    return method;
}

export function makeAutopayMocks(scenario: AutopayScenario, calls: unknown[]) {
    const record = makeAutopayRecorder(scenario, calls);
    return {
        "@/lib/prisma": { __esModule: true, default: makeAutopayDatabase(scenario, record) },
        "@/lib/razorpay": { __esModule: true, default: {
            customers: { create: providerMethod("customers.create", { id: "customer1" }, scenario, record),
                all: providerMethod("customers.all", scenario.customerList || { items: [] }, scenario, record) },
            plans: { create: providerMethod("plans.create", { id: "plan1" }, scenario, record) },
            subscriptions: { create: providerMethod("subscriptions.create", { id: "rzp_sub1", start_at: scenario.startAt ?? 0 }, scenario, record) },
        } },
        "@/lib/utils": { generateReceiptNumber: () => "DON-TEST-1" },
        "@/lib/partner-payments": { confirmPartnerPayment: async (id: string) => { await record("partner", id); return false; } },
        "@/lib/email": { sendDonationReceiptEmail: async (...args: unknown[]) => {
            await record("email", args); return scenario.emailSent !== false;
        } },
    };
}
