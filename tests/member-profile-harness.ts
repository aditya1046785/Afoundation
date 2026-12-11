import { NextRequest } from "next/server";
import { loadMemberRoute } from "./member-route-harness";

export type ProfileScenario = {
    route: "detail" | "me" | "approve";
    method: "GET" | "PUT" | "POST" | "DELETE";
    role?: string | null;
    body?: unknown;
    missing?: boolean;
    caller?: unknown;
    protectedRole?: string;
    permanent?: string;
    emailSent?: boolean;
    failure?: string;
    malformed?: boolean;
};
const paths = {
    detail: "src/app/api/members/[id]/route.ts",
    me: "src/app/api/members/me/route.ts",
    approve: "src/app/api/members/[id]/approve/route.ts",
};

function makeProfileProviders(scenario: ProfileScenario) {
    const calls: unknown[] = [];
    const record = (name: string, value: unknown) => async (args: unknown) => {
        calls.push({ name, args });
        if (scenario.failure === name) throw new Error(`failed ${name}`);
        return value;
    };
    const member = { id: "m1", userId: "u1", memberId: "NF-2026-0001", user: {
        name: "Person", email: "person@example.com", role: scenario.protectedRole || "MEMBER",
    } };
    let found: typeof member | null = member;
    if (scenario.missing) found = null;
    let caller: unknown = { id: "admin", role: "ADMIN", isActive: true };
    if ("caller" in scenario) caller = scenario.caller;
    const db = {
        member: { findFirst: record("member.findFirst", found), findUnique: record("member.findUnique", found),
            update: record("member.update", member), delete: record("member.delete", member) },
        user: { findUnique: record("user.findUnique", caller), update: record("user.update", {}), delete: record("user.delete", {}) },
        donation: { updateMany: record("donation.updateMany", { count: 2 }) },
        $transaction: async (work: unknown) => {
            calls.push({ name: "transaction" });
            if (scenario.failure === "transaction") throw new Error("failed transaction");
            if (typeof work === "function") return work(db);
            return Promise.all(work as Promise<unknown>[]);
        },
    };
    return { calls, mocks: makeProfileMocks(scenario, db, record) };
}

function makeProfileMocks(
    scenario: ProfileScenario, db: unknown,
    record: (name: string, value: unknown) => (args: unknown) => Promise<unknown>,
) {
    const mocks = {
        "@/lib/prisma": { __esModule: true, default: db },
        "@/lib/auth": { auth: async () => {
            if (scenario.role === null) return null;
            return { user: { id: "admin", role: scenario.role || "ADMIN" } };
        } },
        "@/lib/email": {
            sendMemberApprovedEmail: record("approvedEmail", scenario.emailSent !== false),
            sendMemberRejectedEmail: record("rejectedEmail", scenario.emailSent !== false),
        },
    };
    // Record all notification arguments, including fallback reason/member number.
    mocks["@/lib/email"].sendMemberApprovedEmail = async (...args: unknown[]) => record("approvedEmail", scenario.emailSent !== false)(args);
    mocks["@/lib/email"].sendMemberRejectedEmail = async (...args: unknown[]) => record("rejectedEmail", scenario.emailSent !== false)(args);
    return mocks;
}

export async function runProfileScenario(scenario: ProfileScenario) {
    const { calls, mocks } = makeProfileProviders(scenario);
    const path = paths[scenario.route];
    const route = loadMemberRoute(path, mocks) as unknown as Record<string, (request: NextRequest, context: unknown) => Promise<Response>>;
    const request = makeProfileRequest(scenario);
    return captureProfileResult(() => route[scenario.method](request, { params: Promise.resolve({ id: "m1" }) }), calls);
}

function makeProfileRequest(scenario: ProfileScenario) {
    const options: NonNullable<ConstructorParameters<typeof NextRequest>[1]> = { method: scenario.method };
    if (["PUT", "POST"].includes(scenario.method)) options.body = JSON.stringify(scenario.body ?? {});
    if (scenario.body === null) options.body = "null";
    if (scenario.malformed) options.body = "{";
    return new NextRequest(`http://localhost/api/members/m1?permanent=${scenario.permanent || "false"}`, options);
}

async function captureProfileResult(run: () => Promise<Response>, calls: unknown[]) {
    try {
        const response = await run();
        return JSON.parse(JSON.stringify({ status: response.status, body: await response.json(), calls }));
    } catch (error) {
        return JSON.parse(JSON.stringify({ thrown: (error as Error).message, calls }));
    }
}
