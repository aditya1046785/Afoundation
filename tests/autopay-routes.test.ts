import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runAutopayScenario } from "./autopay-route-harness";
import { autopayScenarios } from "./autopay-route-scenarios";

const baseline = JSON.parse(readFileSync(new URL("./autopay-route-baseline.json", import.meta.url), "utf8"));
test("autopay routes preserve original responses, transactions and provider/notification ordering", async (context) => {
    context.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-11T01:00:00Z") });
    for (const [index, scenario] of autopayScenarios.entries()) {
        assert.deepEqual(await runAutopayScenario(scenario), baseline[index], `Scenario ${index}: ${JSON.stringify(scenario)}`);
    }
});
