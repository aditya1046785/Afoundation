import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runAutopayScenario } from "./autopay-route-harness";
import { autopayScenarios, callbackInput, webhookBody } from "./autopay-route-scenarios";

const baseline = JSON.parse(readFileSync(new URL("./autopay-route-baseline.json", import.meta.url), "utf8"));
test("autopay routes validate responses, transactions and provider/notification ordering", async (context) => {
    context.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-11T01:00:00Z") });
    for (const [index, scenario] of autopayScenarios.entries()) {
        assert.deepEqual(await runAutopayScenario(scenario), baseline[index], `Scenario ${index}: ${JSON.stringify(scenario)}`);
    }
});

test("checkout and replay never post funds, failed charges remain retryable", async () => {
    const checkout = await runAutopayScenario({ route: "verify", body: callbackInput });
    const replay = await runAutopayScenario({ route: "webhook", body: webhookBody(), duplicate: true });
    for (const result of [checkout, replay]) {
        assert.equal(result.status, 200);
        const names = result.calls.map((call: { name: string }) => call.name);
        assert(!names.includes("donation.create"));
        assert(!names.includes("autopaySubscription.update"));
        assert(!names.includes("autopaySubscription.updateMany"));
    }
    const mismatch = webhookBody();
    mismatch.payload.payment.entity.amount++;
    const rejected = await runAutopayScenario({ route: "webhook", body: mismatch });
    const conflict = await runAutopayScenario({
        route: "webhook", body: webhookBody(), failure: "donation.create", error: { code: "P2002" },
    });
    for (const result of [rejected, conflict]) {
        assert.equal(result.status, 500);
        assert(!result.calls.some((call: { name: string }) => call.name === "commit"));
    }
});
