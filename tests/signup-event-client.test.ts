import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildEventDonateHref,
  EMPTY_EDITABLE_EVENT,
  shouldRefreshCaptchaOnError,
  stripEventMarkup,
  toEditableEventForm,
  validateEventForm,
} from "../src/logic/signup-event-client";

test("shouldRefreshCaptchaOnError, stripEventMarkup and buildEventDonateHref preserve UI behavior", () => {
  assert.equal(shouldRefreshCaptchaOnError(400), true);
  assert.equal(shouldRefreshCaptchaOnError(429), true);
  assert.equal(shouldRefreshCaptchaOnError(500), false);

  assert.equal(stripEventMarkup("<p>Hello</p><br>World"), " Hello  World");
  assert.equal(buildEventDonateHref("ev 1/2"), "/donate?event=ev%201%2F2");
});

test("toEditableEventForm and validateEventForm preserve IST dates and slug fallback", () => {
  const hydrated = toEditableEventForm({
    ...EMPTY_EDITABLE_EVENT,
    id: "e1",
    title: "Health Camp",
    description: "Free health checkup camp for everyone",
    date: "2026-12-20T04:30:00.000Z",
    time: "",
    endDate: "2026-12-20T11:30:00.000Z",
    endTime: "17:00",
    image: "https://example.com/img.jpg",
    minimumDonation: 250,
  });

  assert.equal(hydrated.date, "2026-12-20");
  assert.equal(hydrated.time, "10:00");
  assert.equal(hydrated.endDate, "2026-12-20");
  assert.equal(hydrated.endTime, "17:00");

  const valid = validateEventForm(hydrated);
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.slug, "health-camp");
  }

  const invalid = validateEventForm(EMPTY_EDITABLE_EVENT);
  assert.equal(invalid.success, false);
});
