import assert from "node:assert/strict";
import { test } from "node:test";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma";
import { authenticateCredentials } from "../src/logic/auth";
import { resolveAuthenticatedRedirectPath } from "../src/logic/auth-redirect";
import { GET, POST } from "../src/app/api/auth/[...nextauth]/route";
import { handlers } from "../lib/auth";

test("nextauth route re-exports handlers GET and POST", () => {
  assert.equal(GET, handlers.GET);
  assert.equal(POST, handlers.POST);
});

test("middleware redirect helper preserves role and approval routing", () => {
  assert.equal(resolveAuthenticatedRedirectPath({ role: "MEMBER", isApproved: false }), "/pending-approval");
  assert.equal(resolveAuthenticatedRedirectPath({ role: "MEMBER", isApproved: true }), "/member/dashboard");
  assert.equal(resolveAuthenticatedRedirectPath({ role: "MEMBER" }), "/member/dashboard");
  assert.equal(resolveAuthenticatedRedirectPath({ role: "SUPER_ADMIN" }), "/admin");
  assert.equal(resolveAuthenticatedRedirectPath({ role: "ADMIN" }), "/admin");
  assert.equal(resolveAuthenticatedRedirectPath({ role: "MANAGER" }), "/admin");
});

test("authenticateCredentials normalizes email, checks active/password, and resolves member approval", async (t) => {
  const originalUserFind = prisma.user.findUnique;
  const originalMemberFind = prisma.member.findUnique;
  const originalCompare = bcrypt.compare;
  const calls: Array<{ name: string; args: unknown }> = [];

  t.after(() => {
    prisma.user.findUnique = originalUserFind;
    prisma.member.findUnique = originalMemberFind;
    bcrypt.compare = originalCompare;
  });

  let mockUser: Record<string, unknown> | null = {
    id: "u1", email: "member@example.com", name: "Member", password: "hash",
    role: "MEMBER", image: null, isActive: true,
  };
  const mockMember: Record<string, unknown> | null = { isApproved: false };
  let passValid = true;

  prisma.user.findUnique = (async (args: unknown) => {
    calls.push({ name: "user.findUnique", args });
    return mockUser;
  }) as unknown as typeof originalUserFind;
  prisma.member.findUnique = (async (args: unknown) => {
    calls.push({ name: "member.findUnique", args });
    return mockMember;
  }) as unknown as typeof originalMemberFind;
  bcrypt.compare = (async () => passValid) as unknown as typeof originalCompare;

  const pending = await authenticateCredentials("  MEMBER@Example.COM ", "secret");
  assert.deepEqual(pending, {
    id: "u1", email: "member@example.com", name: "Member", role: "MEMBER", image: null, isApproved: false,
  });
  assert.equal((calls[0].args as { where: { email: string } }).where.email, "member@example.com");

  passValid = false;
  assert.equal(await authenticateCredentials("member@example.com", "wrong"), null);

  passValid = true;
  mockUser = { ...mockUser, isActive: false };
  assert.equal(await authenticateCredentials("member@example.com", "secret"), null);
});
