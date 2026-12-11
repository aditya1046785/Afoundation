import assert from "node:assert/strict";
import { test } from "node:test";
import { computeCarouselStep, resolveSevaTabKey, SEVA_TAB_IDS } from "../src/logic/home-media-team";
import { SEVA_CHRONICLE_TABS } from "../src/components/public/home/sevaChroniclesData";

test("resolveSevaTabKey handles ArrowRight, ArrowLeft, Home, End and ignores other keys", () => {
  assert.equal(resolveSevaTabKey("ArrowRight", "kitchen"), "classrooms");
  assert.equal(resolveSevaTabKey("ArrowRight", "temple"), "kitchen");
  assert.equal(resolveSevaTabKey("ArrowLeft", "kitchen"), "temple");
  assert.equal(resolveSevaTabKey("ArrowLeft", "rescue"), "classrooms");
  assert.equal(resolveSevaTabKey("Home", "rescue"), "kitchen");
  assert.equal(resolveSevaTabKey("End", "kitchen"), "temple");
  assert.equal(resolveSevaTabKey("Enter", "kitchen"), null);
});

test("computeCarouselStep advances, reverses at boundaries, and clamps targets", () => {
  assert.deepEqual(computeCarouselStep(0, 900, 314, 1), { nextDirection: 1, target: 314 });
  assert.deepEqual(computeCarouselStep(900, 900, 314, 1), { nextDirection: -1, target: 628 });
  assert.deepEqual(computeCarouselStep(1, 900, 314, -1), { nextDirection: 1, target: 314 });
  assert.deepEqual(computeCarouselStep(700, 900, 314, 1), { nextDirection: 1, target: 900 });
});

test("SEVA_CHRONICLE_TABS preserves all four tabs and three stories each", () => {
  assert.deepEqual(SEVA_CHRONICLE_TABS.map((t) => t.id), [...SEVA_TAB_IDS]);
  for (const tab of SEVA_CHRONICLE_TABS) {
    assert.equal(tab.stories.length, 3);
  }
});
