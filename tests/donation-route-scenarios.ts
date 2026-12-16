export type DonationScenario = {
    route: "list" | "order" | "verify";
    body?: unknown;
    query?: string;
    role?: string | null;
    approved?: boolean;
    campaign?: boolean;
    event?: boolean;
    member?: boolean;
    referral?: "missing" | "self" | "other";
    signature?: boolean;
    missing?: boolean;
    status?: string;
    count?: number;
    updatedMissing?: boolean;
    notes?: string | null;
    emailSent?: boolean;
    paidAt?: boolean;
    failure?: string;
    malformed?: boolean;
};
export const orderInput = { amount: 100, donorName: "Donor", donorEmail: "Donor@Example.com", wants80G: false };
export const paymentInput = { razorpay_order_id: "order1", razorpay_payment_id: "pay1", razorpay_signature: "signature" };
export const donationScenarios: DonationScenario[] = [];
for (const role of [null, "MEMBER", "MANAGER", "ADMIN", "SUPER_ADMIN", "OTHER"]) {
    donationScenarios.push({ route: "list", role, query: "?search=Donor&status=FAILED&page=2&pageSize=5" });
}
donationScenarios.push({ route: "list", role: "MEMBER", approved: false });
donationScenarios.push({ route: "list", query: "?page=-1&pageSize=1000" });
donationScenarios.push({ route: "list" });
donationScenarios.push({ route: "list", failure: "donation.findMany" });
for (const body of [null, {}, { ...orderInput, amount: 0 }, { ...orderInput, wants80G: true },
    orderInput, { ...orderInput, wants80G: true, donorPAN: " abcde1234f " },
    { ...orderInput, purpose: "", message: "Message", donorPhone: "9876543210" },
    { ...orderInput, donationType: "crowdfunding" },
    { ...orderInput, eventId: "event1" }, { ...orderInput, eventId: "event1", amount: 49 },
    { ...orderInput, donationType: "crowdfunding", crowdfundingCampaignId: "campaign1" },
    { ...orderInput, donationType: "crowdfunding", crowdfundingCampaignId: "campaign1", crowdfundingCampaignTitle: " Custom title " },
    { ...orderInput, donationType: "crowdfunding", eventId: "event1" },
    { ...orderInput, donationType: "crowdfunding", crowdfundingCampaignId: "campaign1", eventId: "event1" },
]) donationScenarios.push({ route: "order", body });
donationScenarios.push({ route: "order", malformed: true });
donationScenarios.push({ route: "order", body: { ...orderInput, eventId: "event1" }, event: false });
donationScenarios.push({ route: "order", body: { ...orderInput, donationType: "crowdfunding", crowdfundingCampaignId: "campaign1", eventId: "event1" }, campaign: false });
for (const member of [true, false]) {
    for (const referral of ["missing", "self", "other"] as const) {
        donationScenarios.push({ route: "order", body: { ...orderInput, referralCode: " NF-REF " }, member, referral });
    }
}
for (const failure of ["receipt.sequence", "order", "member.findFirst", "member.findUnique", "donation.create"]) {
    donationScenarios.push({ route: "order", body: { ...orderInput, referralCode: "NF-REF" }, failure });
}
for (const body of [null, {}, { ...paymentInput, razorpay_signature: "" }, paymentInput]) {
    donationScenarios.push({ route: "verify", body });
}
donationScenarios.push({ route: "verify", malformed: true });
donationScenarios.push({ route: "verify", body: paymentInput, signature: false });
donationScenarios.push({ route: "verify", body: paymentInput, missing: true });
for (const status of ["COMPLETED", "FAILED", "REFUNDED"]) {
    donationScenarios.push({ route: "verify", body: paymentInput, status, count: 0 });
}
for (const notes of [null, "{", "null", "{}", '{"donationType":"general","crowdfundingCampaignId":"campaign1"}',
    '{"donationType":"crowdfunding"}', '{"donationType":"crowdfunding","crowdfundingCampaignId":"campaign1"}',
    '{"donationType":"crowdfunding","crowdfundingCampaignId":"campaign1","crowdfundingCampaignTitle":"Food"}']) {
    donationScenarios.push({ route: "verify", body: paymentInput, notes });
}
for (const count of [0, 1]) {
    donationScenarios.push({ route: "verify", body: paymentInput, count, updatedMissing: true });
    donationScenarios.push({ route: "verify", body: paymentInput, count, notes: '{"donationType":"crowdfunding","crowdfundingCampaignId":"campaign1"}' });
}
donationScenarios.push({ route: "verify", body: paymentInput, emailSent: false, paidAt: false });
for (const failure of ["signature", "donation.findFirst", "transaction", "donation.updateMany", "crowdfundingCampaign.update", "donation.findUnique", "email"]) {
    donationScenarios.push({ route: "verify", body: paymentInput, notes: '{"donationType":"crowdfunding","crowdfundingCampaignId":"campaign1"}', failure });
}
