import assert from "node:assert/strict";
import { test } from "node:test";
import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { loadMemberRoute, memberMocks, memberRequest } from "./member-route-harness";

const registerPath = "src/app/api/register/route.ts";
const membersPath = "src/app/api/members/route.ts";
const signup = {
    name: "Donor", email: " PERSON@EXAMPLE.COM ", phone: "9876543210", position: "Volunteer",
    password: "password123", confirmPassword: "password123", agreeToTerms: true,
    captchaAnswer: "4", captchaToken: "token", referralCode: "NF-2026-0002",
};
const adminInput = { name: "Donor", email: "Person@example.com", phone: "9876543210" };
function conflict(target: unknown) {
    return new Prisma.PrismaClientKnownRequestError("conflict", { code: "P2002", clientVersion: "test", meta: { target } });
}

for (const path of [registerPath, membersPath]) {
    test(`${path} preserves duplicate email errors before hashing`, async () => {
        const { calls, mocks, db } = memberMocks();
        db.user.findUnique = async () => ({ id: "existing" });
        let input: unknown = adminInput;
        let error = "Email already registered.";
        if (path === registerPath) { input = signup; error = "Email already registered. Please login instead."; }
        const response = await loadMemberRoute(path, mocks).POST(memberRequest(input));
        assert.equal(response.status, 400);
        assert.deepEqual(await response.json(), { success: false, error });
        assert.equal(calls.some(call => call.name === "hash"), false);
        if (path === registerPath) assert.deepEqual(calls.at(-1), { name: "attempt", args: { ipAddress: "ip1", email: "person@example.com", outcome: "duplicate_email" } });
    });
    test(`${path} preserves malformed JSON handling`, async t => {
        t.mock.method(console, "error", () => {});
        const { calls, mocks } = memberMocks();
        const request = new NextRequest("http://localhost/api", { method: "POST", body: "{" });
        const response = await loadMemberRoute(path, mocks).POST(request);
        assert.equal(response.status, 500);
        if (path === registerPath) assert.deepEqual(calls.at(-1), { name: "attempt", args: { ipAddress: "ip1", outcome: "server_error" } });
        assert.equal(calls.some(call => call.name === "transaction"), false);
    });
    test(`${path} preserves five transaction attempts and does not email after exhaustion`, async t => {
        t.mock.method(console, "error", () => {});
        const { calls, mocks, db } = memberMocks();
        const ids: string[] = [];
        db.member.create = async query => { ids.push((query as { data: { memberId: string } }).data.memberId); throw conflict(["memberId"]); };
        let input: unknown = adminInput;
        if (path === registerPath) input = signup;
        const response = await loadMemberRoute(path, mocks).POST(memberRequest(input));
        assert.equal(response.status, 500);
        assert.equal(calls.filter(call => call.name === "transaction").length, 5);
        assert.equal(calls.some(call => call.name === "email"), false);
        const year = new Date().getFullYear();
        let expected = [1, 2, 3, 4, 5];
        if (path === registerPath) expected = [1, 1, 1, 1, 1];
        assert.deepEqual(ids, expected.map(seq => `NF-${year}-${String(seq).padStart(4, "0")}`));
    });
    test(`${path} preserves non-member conflict handling without retry`, async t => {
        t.mock.method(console, "error", () => {});
        const { calls, mocks, db } = memberMocks();
        db.user.create = async () => { throw conflict(["email"]); };
        let input: unknown = adminInput;
        let status = 400;
        if (path === registerPath) { input = signup; status = 500; }
        const response = await loadMemberRoute(path, mocks).POST(memberRequest(input));
        assert.equal(response.status, status);
        assert.equal(calls.filter(call => call.name === "transaction").length, 1);
        assert.equal(calls.some(call => call.name === "email"), false);
    });
}

test("signup invalid referral returns 400 after hashing without recording a new outcome", async () => {
    const { calls, mocks, db } = memberMocks();
    db.member.findUnique = async () => null;
    const response = await loadMemberRoute(registerPath, mocks).POST(memberRequest(signup));
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { success: false, error: "Invalid referral link. Please use a valid member referral URL." });
    assert.equal(calls.some(call => call.name === "hash"), true);
    assert.equal(calls.some(call => call.name === "attempt"), false);
    assert.equal(calls.some(call => call.name === "transaction"), false);
});

test("signup validation/honeypot schema failure logs raw email before protection checks", async () => {
    const { calls, mocks } = memberMocks();
    const response = await loadMemberRoute(registerPath, mocks).POST(memberRequest({ ...signup, website: "bot" }));
    assert.equal(response.status, 400);
    assert.deepEqual(calls, [{ name: "attempt", args: { ipAddress: "ip1", email: " PERSON@EXAMPLE.COM ", outcome: "validation_failed" } }]);
});

test("admin preserves explicit password, approval and optional member fields", async () => {
    const { calls, mocks } = memberMocks();
    const response = await loadMemberRoute(membersPath, mocks).POST(memberRequest({
        ...adminInput, password: "custom123", isApproved: true, dateOfBirth: "2000-01-02", fatherName: "Father", membershipType: "LIFETIME",
    }));
    assert.equal(response.status, 201);
    assert.deepEqual(calls.find(call => call.name === "hash")!.args, { password: "custom123", cost: 10 });
    const query = calls.find(call => call.name === "member.create")!.args as { data: Record<string, unknown> };
    assert.equal(query.data.isApproved, true);
    assert.equal(query.data.membershipType, "LIFETIME");
    assert.equal(query.data.fatherName, "Father");
    assert.deepEqual(query.data.dateOfBirth, new Date("2000-01-02"));
});
