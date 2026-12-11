import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EMPTY_CAMPAIGN_FORM,
  findCampaignById,
  toCampaignEditForm,
} from "../src/logic/crowdfunding-form";

test("EMPTY_CAMPAIGN_FORM, toCampaignEditForm and findCampaignById preserve campaign form behavior", () => {
  assert.equal(EMPTY_CAMPAIGN_FORM.raised, "0");
  assert.equal(EMPTY_CAMPAIGN_FORM.isActive, true);

  const list = [
    { id: "c1", title: "Education", description: "Books", target: 50000, raised: 12000, image: "https://a.com/1.jpg", category: "Education", isActive: true },
    { id: "c2", title: "Health", description: "Care", target: 10000, raised: 0, image: "https://a.com/2.jpg", category: "Health", isActive: false },
  ];

  const found = findCampaignById(list, "c2");
  assert.ok(found);
  assert.deepEqual(toCampaignEditForm(found), {
    title: "Health",
    description: "Care",
    target: "10000",
    raised: "0",
    image: "https://a.com/2.jpg",
    category: "Health",
    isActive: false,
  });

  assert.equal(findCampaignById(list, ["c1"])?.id, "c1");
  assert.equal(findCampaignById(list, "missing"), undefined);
});
