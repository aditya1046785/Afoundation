import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runDonationScenario } from "./donation-route-harness";
import { donationScenarios } from "./donation-route-scenarios";

const baseline = JSON.parse(readFileSync(new URL("./donation-route-baseline.json", import.meta.url), "utf8"));
test("one-time donation routes preserve original responses and ordered side effects", async (context) => {
    context.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-11T01:00:00Z") });
    for (const [index, scenario] of donationScenarios.entries()) {
        assert.deepEqual(await runDonationScenario(scenario), baseline[index], `Scenario ${index}: ${JSON.stringify(scenario)}`);
    }
});
