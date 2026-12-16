export type AutopayScenario = {
    route: "create" | "verify" | "webhook";
    body?: unknown;
    raw?: string;
    signature?: "missing" | "invalid" | "short" | "badhex" | "uppercase" | "trailing" | "canonical";
    secretMissing?: boolean;
    storedCustomer?: boolean;
    fallbackCustomer?: boolean;
    customerError?: string;
    customerList?: unknown;
    startAt?: number;
    member?: boolean;
    referral?: boolean;
    subscription?: Record<string, unknown> | null;
    duplicate?: boolean;
    duplicateEvent?: boolean;
    count?: number;
    failure?: string;
    error?: { code?: string; message?: string };
    eventHeader?: string;
    emailSent?: boolean;
};
export const autopayInput = {
    amount: 100.25, frequency: "MONTHLY", donorName: " Donor ", donorEmail: "Donor@Example.com",
    donorPhone: "9876543210", wants80G: false,
};
export const callbackInput = { subscriptionId: "sub1", razorpayPaymentId: "pay1" };
export function webhookBody(event = "subscription.charged") {
    return { event, event_id: "event1", payload: { subscription: { entity: { id: "rzp_sub1", charge_at: 1800000000 } }, payment: { entity: { id: "pay1", amount: 10025, currency: "INR" } } } };
}
export const autopayScenarios: AutopayScenario[] = [];
for (const body of [null, {}, { ...autopayInput, amount: 0 }, { ...autopayInput, wants80G: true },
    autopayInput, { ...autopayInput, donorPhone: "", wants80G: true, donorPAN: " abcde1234f ", purpose: "Food", message: "Hello", referralCode: " NF-REF " },
    { ...autopayInput, frequency: "WEEKLY" }, { ...autopayInput, frequency: "YEARLY" },
]) autopayScenarios.push({ route: "create", body });
autopayScenarios.push({ route: "create", raw: "{" });
autopayScenarios.push({ route: "create", body: autopayInput, storedCustomer: true, startAt: 0 });
autopayScenarios.push({ route: "create", body: { ...autopayInput, donorPhone: undefined }, storedCustomer: true });
for (const member of [true, false]) {
    for (const referral of [true, false]) autopayScenarios.push({ route: "create", body: { ...autopayInput, referralCode: "NF-REF" }, member, referral });
}
for (const customerList of [{ items: [{ id: "email_customer", email: " DONOR@EXAMPLE.COM " }] },
    { items: [{ id: "phone_customer", email: "other@example.com", contact: "9876543210" }] }, {}, { items: [] }]) {
    autopayScenarios.push({ route: "create", body: autopayInput, customerError: "Customer already exists", customerList });
}
autopayScenarios.push({ route: "create", body: autopayInput, customerError: "Customer already exists", fallbackCustomer: true });
autopayScenarios.push({ route: "create", body: autopayInput, customerError: "Provider unavailable" });
for (const failure of ["autopaySubscription.findFirst", "customers.all", "plans.create", "member.findUnique", "member.findFirst", "subscriptions.create", "autopaySubscription.create"]) {
    autopayScenarios.push({ route: "create", body: { ...autopayInput, referralCode: "NF-REF" }, customerError: "Customer already exists", fallbackCustomer: true, failure });
}
for (const body of [null, {}, { ...callbackInput, razorpaySignature: "" }, { ...callbackInput, subscriptionId: 1 }, callbackInput]) {
    autopayScenarios.push({ route: "verify", body });
}
autopayScenarios.push({ route: "verify", raw: "{" });
for (const signature of ["invalid", "short", "badhex"] as const) autopayScenarios.push({ route: "verify", body: callbackInput, signature });
autopayScenarios.push({ route: "verify", body: callbackInput, secretMissing: true });
autopayScenarios.push({ route: "verify", body: callbackInput, subscription: null });
autopayScenarios.push({ route: "verify", body: callbackInput, subscription: { razorpaySubscriptionId: null } });
autopayScenarios.push({ route: "verify", body: callbackInput, duplicate: true, subscription: { status: "PAUSED" } });
for (const subscription of [{ status: "CANCELLED" }, { wants80G: null, donorPAN: "ABCDE1234F" }, { wants80G: false, donorPAN: "ABCDE1234F", purpose: "Food" }]) {
    autopayScenarios.push({ route: "verify", body: callbackInput, subscription });
}
for (const failure of ["autopaySubscription.findUnique", "donation.findFirst", "autopaySubscription.update", "receipt.sequence", "donation.create"]) {
    autopayScenarios.push({ route: "verify", body: callbackInput, failure });
}
for (const signature of ["missing", "invalid", "short"] as const) autopayScenarios.push({ route: "webhook", raw: "{", signature });
autopayScenarios.push({ route: "webhook", raw: "{", secretMissing: true });
autopayScenarios.push({ route: "webhook", raw: "{" });
for (const body of [null, {}, [], "text", webhookBody(), { ...webhookBody(), event_id: undefined }, { ...webhookBody(), event_id: "" }]) {
    autopayScenarios.push({ route: "webhook", body });
}
for (const event of ["subscription.activated", "subscription.resumed", "subscription.paused", "subscription.cancelled", "subscription.failed", "payment.captured", "unknown"]) {
    autopayScenarios.push({ route: "webhook", body: webhookBody(event) });
    autopayScenarios.push({ route: "webhook", body: webhookBody(event), count: 0 });
    autopayScenarios.push({ route: "webhook", body: { event } });
}
autopayScenarios.push({ route: "webhook", body: webhookBody(), duplicateEvent: true });
autopayScenarios.push({ route: "webhook", body: webhookBody("payment.captured"), duplicateEvent: true });
autopayScenarios.push({ route: "webhook", body: webhookBody(), eventHeader: "header-event" });
autopayScenarios.push({ route: "webhook", body: webhookBody(), duplicate: true });
autopayScenarios.push({ route: "webhook", body: webhookBody(), count: 0 });
autopayScenarios.push({ route: "webhook", body: webhookBody(), subscription: null });
autopayScenarios.push({ route: "webhook", body: { event: "subscription.charged" } });
for (const subscription of [{ status: "CANCELLED" }, { status: "PAUSED", frequency: "WEEKLY" }, { frequency: "YEARLY" },
    { wants80G: null, donorPAN: "ABCDE1234F" }, { wants80G: false, donorPAN: "ABCDE1234F", purpose: "Food" }]) {
    autopayScenarios.push({ route: "webhook", body: webhookBody(), subscription });
}
for (const failure of ["partner", "webhookEvent.findUnique", "transaction", "webhookEvent.create", "autopaySubscription.findFirst", "autopaySubscription.updateMany", "donation.findFirst", "receipt.sequence", "donation.create", "commit", "email"]) {
    let body = webhookBody();
    if (failure === "partner") body = webhookBody("payment.captured");
    autopayScenarios.push({ route: "webhook", body, failure });
}
for (const error of [{ code: "P2002" }, { message: "Unique constraint failed on field" }, { message: "Error P2002" }]) {
    autopayScenarios.push({ route: "webhook", body: webhookBody(), failure: "webhookEvent.create", error });
}
autopayScenarios.push({ route: "webhook", body: webhookBody(), emailSent: false });

// Callback signatures decode hex; webhook signatures compare the literal hex text.
for (const signature of ["uppercase", "trailing"] as const) {
    autopayScenarios.push({ route: "verify", body: callbackInput, signature });
    autopayScenarios.push({ route: "webhook", body: webhookBody(), signature });
}
autopayScenarios.push({ route: "create", body: autopayInput, startAt: 1800000000 });
autopayScenarios.push({ route: "webhook", raw: JSON.stringify(webhookBody(), null, 2) });
autopayScenarios.push({ route: "webhook", raw: JSON.stringify(webhookBody(), null, 2), signature: "canonical" });
autopayScenarios.push({ route: "webhook", body: webhookBody(), failure: "donation.create", error: { code: "P2002" } });
