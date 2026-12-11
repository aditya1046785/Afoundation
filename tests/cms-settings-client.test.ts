import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addNavLink,
  CMS_GENERAL_KEYS,
  CMS_HOME_KEYS,
  loadAllSiteSettings,
  parseNavLinks,
  pickSettingsSubset,
  removeNavLink,
  saveAllSiteSettings,
  saveSiteSettingsSection,
  updateNavLink,
} from "../src/logic/cms-settings-client";

test("pickSettingsSubset and CMS key groups preserve section keys and empty defaults", () => {
  const subset = pickSettingsSubset(
    { org_name: "Nirashray", extra_key: "ignored" },
    CMS_GENERAL_KEYS.org,
  );
  assert.deepEqual(subset, {
    org_name: "Nirashray",
    org_tagline: "",
    org_description: "",
    org_logo: "",
    registration_number: "",
  });

  assert.equal(CMS_GENERAL_KEYS.signature[0], "admin_signature");
  assert.equal(CMS_HOME_KEYS.hero.includes("hero_heading"), true);
  assert.equal(CMS_HOME_KEYS.donateCta.includes("donate_amounts"), true);
  assert.equal(CMS_HOME_KEYS.testimonials.includes("testimonial3_image"), true);
});

test("saveSiteSettingsSection sends PUT/POST to /api/site-settings with picked subset", async (t) => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const origFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = origFetch; });

  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init || {} });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }) as typeof fetch;

  const ok = await saveSiteSettingsSection(["org_name", "org_tagline"], { org_name: "Test" });
  assert.equal(ok, true);
  assert.equal(calls[0].url, "/api/site-settings");
  assert.equal(calls[0].init.method, "PUT");
  assert.equal(calls[0].init.body, JSON.stringify({ org_name: "Test", org_tagline: "" }));
});

test("loadAllSiteSettings and saveAllSiteSettings preserve GET and POST /api/site-settings behavior", async (t) => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const origFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = origFetch; });

  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init || {} });
    if (init?.method === "POST") {
      return new Response(JSON.stringify({ success: false }), { status: 400 });
    }
    return new Response(JSON.stringify({ success: true, data: { about_heading: "About" } }), { status: 200 });
  }) as typeof fetch;

  const loaded = await loadAllSiteSettings();
  assert.deepEqual(loaded, { about_heading: "About" });
  assert.equal(calls[0].url, "/api/site-settings");

  const saved = await saveAllSiteSettings({ about_heading: "Updated" }, "Saved!");
  assert.equal(saved, false);
  assert.equal(calls[1].init.method, "POST");
  assert.equal(calls[1].init.body, JSON.stringify({ about_heading: "Updated" }));
});

test("saveAllSiteSettings supports catchMessage and nav link helpers transform arrays safely", async (t) => {
  const origFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = origFetch; });

  globalThis.fetch = (async () => {
    throw new Error("network down");
  }) as typeof fetch;

  const ok = await saveAllSiteSettings({ org_name: "Test" }, "Saved", { catchMessage: "An error occurred." });
  assert.equal(ok, false);

  assert.deepEqual(parseNavLinks("not-json"), []);
  const added = addNavLink(parseNavLinks('[{"label":"Home","url":"/"}]'));
  assert.deepEqual(added, [{ label: "Home", url: "/" }, { label: "", url: "" }]);
  const updated = updateNavLink(added, 1, "label", "About");
  assert.deepEqual(updated, [{ label: "Home", url: "/" }, { label: "About", url: "" }]);
  assert.deepEqual(removeNavLink(updated, 0), [{ label: "About", url: "" }]);
});
