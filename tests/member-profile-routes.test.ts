import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runProfileScenario } from "./member-profile-harness";
import { profileScenarios } from "./member-profile-scenarios";

const baseline = JSON.parse(readFileSync(new URL("./member-profile-baseline.json", import.meta.url), "utf8"));
for (const [index, scenario] of profileScenarios.entries()) {
    test(`profile compatibility ${index}: ${JSON.stringify(scenario)}`, async () => {
        assert.deepEqual(await runProfileScenario(scenario), baseline[index]);
    });
}
