import assert from "node:assert/strict";
import { test } from "node:test";
import { loadMemberRoute, memberMocks, memberRequest } from "./member-route-harness";

const registerPath = "src/app/api/register/route.ts";
const membersPath = "src/app/api/members/route.ts";
const signup = {
    name: "Donor", email: " PERSON@EXAMPLE.COM ", phone: "9876543210", position: "Volunteer",
    password: "password123", confirmPassword: "password123", agreeToTerms: true,
    captchaAnswer: "4", captchaToken: "token", referralCode: " NF-2026-0002 ",
};
const adminInput = { name: "Donor", email: "Person@example.com", phone: "9876543210" };

for (const emailSent of [true, false]) {
    test(`signup preserves normalized identity, transaction order and email outcome (${emailSent})`, async () => {
        const { calls, mocks } = memberMocks({ emailSent });
        const response = await loadMemberRoute(registerPath, mocks).POST(memberRequest(signup));
        assert.equal(response.status, 201);
        assert.deepEqual(await response.json(), {
            success: true, message: emailSent ? "Registration successful! Please login." : "Registration successful! Welcome email could not be delivered.",
            data: { userId: "u1", memberId: "NF-2026-0001", referredByMemberId: "ref1" }, emailSent,
        });
        assert.deepEqual(calls.map(call => call.name), ["rateLimit", "user.findUnique", "hash", "member.findUnique", "transaction", "user.create", "member.findFirst", "member.create", "donation.updateMany", "email", "attempt"]);
        assert.deepEqual(calls.find(call => call.name === "donation.updateMany")!.args, { where: { donorEmail: "person@example.com", memberId: null }, data: { memberId: "m1" } });
        assert.deepEqual(calls.find(call => call.name === "hash")!.args, { password: "password123", cost: 10 });
    });
    test(`admin creation preserves defaults, query order and email outcome (${emailSent})`, async () => {
        const { calls, mocks } = memberMocks({ emailSent });
        const response = await loadMemberRoute(membersPath, mocks).POST(memberRequest({ ...adminInput, isApproved: "true" }));
        assert.equal(response.status, 201);
        assert.deepEqual(await response.json(), {
            success: true, data: { userId: "u1", memberRecordId: "m1", memberId: "NF-2026-0001" }, emailSent,
            message: emailSent ? "Member created successfully and welcome email sent." : "Member created successfully, but the welcome email could not be sent.",
        });
        assert.deepEqual(calls.map(call => call.name), ["user.findUnique", "hash", "transaction", "member.findFirst", "user.create", "member.create", "donation.updateMany", "email"]);
        assert.deepEqual(calls.find(call => call.name === "hash")!.args, { password: "Admin@123", cost: 10 });
        assert.deepEqual(calls.find(call => call.name === "user.findUnique")!.args, { where: { email: "Person@example.com" }, select: { id: true } });
        const query = calls.find(call => call.name === "member.create")!.args as { data: { isApproved: boolean; dateOfBirth: null }; select: unknown };
        assert.equal(query.data.isApproved, false);
        assert.equal(query.data.dateOfBirth, null);
        assert.deepEqual(query.select, { id: true, memberId: true });
    });
}

for (const [options, status, outcome] of [
    [{ captcha: false }, 400, "captcha_failed"], [{ blocked: true }, 429, "rate_limited"],
] as const) {
    test(`signup preserves ${outcome} response/logging`, async () => {
        const { calls, mocks } = memberMocks(options);
        const response = await loadMemberRoute(registerPath, mocks).POST(memberRequest(signup));
        assert.equal(response.status, status);
        if (status === 429) assert.equal(response.headers.get("Retry-After"), "3600");
        assert.deepEqual(calls.at(-1), { name: "attempt", args: { ipAddress: "ip1", email: "person@example.com", outcome } });
        assert.equal(calls.some(call => call.name === "transaction"), false);
    });
}

for (const role of [null, "MEMBER", "MANAGER"]) {
    test(`member creation retains auth for ${role}`, async () => {
        const { calls, mocks } = memberMocks({ role });
        const response = await loadMemberRoute(membersPath, mocks).POST(memberRequest(adminInput));
        assert.equal(response.status, role === null ? 401 : 403);
        assert.equal(calls.length, 0);
    });
}

test("member list preserves staff access, combined filters, projection and pagination", async () => {
    const { calls, mocks } = memberMocks({ role: "MANAGER" });
    const response = await loadMemberRoute(membersPath, mocks).GET(memberRequest(null, "?search=Bob&isApproved=false&isActive=true&page=2&pageSize=5&membershipType=LIFETIME"));
    assert.deepEqual(await response.json(), { success: true, data: { members: [], total: 0, page: 2, pageSize: 5, totalPages: 0 } });
    const query = calls[0].args as { where: unknown; skip: number; take: number; orderBy: unknown };
    assert.deepEqual(query.where, {
        OR: [{ user: { name: { contains: "Bob", mode: "insensitive" } } }, { user: { email: { contains: "Bob", mode: "insensitive" } } }, { memberId: { contains: "Bob", mode: "insensitive" } }],
        membershipType: "LIFETIME", isApproved: false, user: { isActive: true },
    });
    assert.equal(query.skip, 5);
    assert.equal(query.take, 5);
    assert.deepEqual(query.orderBy, { createdAt: "desc" });
});
