import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import { NextRequest } from "next/server";

const nativeRequire = createRequire(import.meta.url);
export function loadMemberRoute(file: string, mocks: Record<string, unknown>) {
    const cache = new Map<string, { exports: Record<string, unknown> }>();
    function load(name: string): unknown {
        if (name in mocks) return mocks[name];
        if (!name.startsWith("/") && !name.startsWith("@/")) return nativeRequire(name);
        let path = name;
        if (name.startsWith("@/")) path = resolve(name.replace("@/", ""));
        if (!existsSync(path + ".ts") && !path.endsWith(".ts")) path = resolve("src", name.replace("@/", ""));
        if (!path.endsWith(".ts")) path += ".ts";
        if (cache.has(path)) return cache.get(path)!.exports;
        const loaded = { exports: {} };
        cache.set(path, loaded);
        const source = ts.transpileModule(readFileSync(path, "utf8"), {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
        }).outputText;
        const localRequire = (id: string) => load(id.startsWith(".") ? resolve(dirname(path), id) : id);
        new Function("require", "module", "exports", source)(localRequire, loaded, loaded.exports);
        return loaded.exports;
    }
    return load(resolve(file)) as {
        GET: (request: NextRequest) => Promise<Response>;
        POST: (request: NextRequest) => Promise<Response>;
    };
}

export function memberRequest(body: unknown, query = "") {
    return new NextRequest(`http://localhost/api/members${query}`, {
        method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" },
    });
}

function mockDatabase() {
    const calls: Array<{ name: string; args: unknown }> = [];
    const record = (name: string, result: unknown) => async (args?: unknown) => {
        calls.push({ name, args });
        return result;
    };
    const db = {
        user: { findUnique: record("user.findUnique", null), create: record("user.create", { id: "u1" }) },
        member: {
            findFirst: record("member.findFirst", null), findUnique: record("member.findUnique", { id: "ref1" }),
            create: record("member.create", { id: "m1", memberId: "NF-2026-0001" }),
            findMany: record("member.findMany", []), count: record("member.count", 0),
        },
        donation: { updateMany: record("donation.updateMany", { count: 1 }) },
        $transaction: async <T>(work: (tx: unknown) => Promise<T>) => {
            calls.push({ name: "transaction", args: null });
            return work(db);
        },
    };
    return { db, calls, record };
}

export function memberMocks(options: { emailSent?: boolean; blocked?: boolean; captcha?: boolean; role?: string | null } = {}) {
    const { db, calls, record } = mockDatabase();
    const mocks = {
        "@/lib/prisma": { __esModule: true, default: db },
        "@/lib/auth": { auth: async () => {
            if (options.role === null) return null;
            return { user: { id: "admin", role: options.role || "ADMIN" } };
        } },
        "bcryptjs": { hash: async (password: string, cost: number) => {
            calls.push({ name: "hash", args: { password, cost } }); return "hashed";
        } },
        "@/lib/email": { sendWelcomeEmail: async (...args: unknown[]) => {
            calls.push({ name: "email", args }); return options.emailSent !== false;
        } },
        "@/lib/security": {
            getClientIpAddress: async () => "ip1",
            verifyCaptchaChallenge: () => options.captcha !== false,
            checkRegistrationRateLimit: record("rateLimit", { blocked: !!options.blocked, retryAfterSeconds: 3600 }),
            recordRegistrationAttempt: record("attempt", undefined),
        },
    };
    return { db, calls, mocks };
}
