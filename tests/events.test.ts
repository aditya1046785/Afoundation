import assert from "node:assert/strict";
import { test } from "node:test";
import { eventSchema, eventRegistrationSchema } from "../lib/validations";
import { eventParticipants } from "../lib/event-participants";

const event = {
  title: "Community day",
  slug: "community-day",
  description: "An invitation to our community.",
  date: "2026-12-10",
  time: "10:00",
  endDate: "2026-12-10",
  endTime: "12:00",
  image: "https://example.com/event.jpg",
  minimumDonation: 100,
  isPublished: true,
};
test("event requires a valid end after start and an image and positive minimum", () => {
  assert.equal(eventSchema.safeParse(event).success, true);
  for (const patch of [
    { endTime: "09:00" },
    { endTime: "10:00" },
    { endDate: "2026-02-30" },
    { time: "25:00" },
    { image: "" },
    { image: "javascript:alert(1)" },
    { minimumDonation: 0 },
    { minimumDonation: 1.001 },
  ]) {
    assert.equal(
      eventSchema.safeParse({ ...event, ...patch }).success,
      false,
      JSON.stringify(patch),
    );
  }
  assert.equal(
    eventSchema.safeParse({ ...event, endDate: "2026-12-11", endTime: "01:00" })
      .success,
    true,
  );
});
test("joining accepts either contact, requires name and rejects malformed contacts", () => {
  for (const contact of [
    { email: "person@example.com" },
    { phone: "9876543210" },
    { email: "person@example.com", phone: "9876543210" },
  ])
    assert.equal(
      eventRegistrationSchema.safeParse({ name: "A Person", ...contact })
        .success,
      true,
    );
  for (const input of [
    { name: "A Person" },
    { name: "", email: "p@example.com" },
    { name: "A Person", email: "bad" },
    { name: "A Person", phone: "123" },
  ])
    assert.equal(eventRegistrationSchema.safeParse(input).success, false);
});
test("paid attendance includes direct donors and moves matching form registrations out of unpaid", () => {
  const createdAt = new Date();
  const registrations = [
    {
      id: "r1",
      name: "Joined by phone",
      email: null,
      phone: "9876543210",
      createdAt,
    },
    {
      id: "r2",
      name: "Unpaid",
      email: "unpaid@example.com",
      phone: null,
      createdAt,
    },
  ];
  const donations = [
    {
      id: "d1",
      donorName: "Donor",
      donorEmail: "DONOR@example.com",
      donorPhone: null,
      amount: 100,
      paidAt: createdAt,
      createdAt,
    },
    {
      id: "d2",
      donorName: "Donor",
      donorEmail: "donor@example.com",
      donorPhone: "9876543210",
      amount: 200,
      paidAt: createdAt,
      createdAt,
    },
  ];
  const result = eventParticipants(registrations, donations);
  assert.equal(result.paid.length, 1);
  assert.equal(result.paid[0].amount, 300);
  assert.deepEqual(
    result.unpaid.map((p) => p.id),
    ["r2"],
  );
  assert.equal(eventParticipants([], donations).paid.length, 1);
  assert.equal(eventParticipants(registrations, []).unpaid.length, 2);
});
