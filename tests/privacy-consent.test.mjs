import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { analyticsUrl, deniedConsent } from "../lib/analytics-consent.ts";
import { languageDestination } from "../lib/language-destination.ts";

test("analytics page and referrer URLs exclude query strings and fragments", () => {
  assert.equal(analyticsUrl("https://pixeasytools.com/ko/world-time-converter?b=seoul&t=123#results"),
    "https://pixeasytools.com/ko/world-time-converter");
  assert.equal(analyticsUrl(""), "");
  assert.equal(analyticsUrl("file:///private/image.png"), "");
  assert.equal(Object.values(deniedConsent).length, 4);
  assert.ok(Object.values(deniedConsent).every(value => value === "denied"));
});

test("GA is gated by opt-in and configured for explicit sanitized pageviews", async () => {
  const root = await readFile(new URL("../components/root-document.tsx", import.meta.url), "utf8");
  const consent = await readFile(new URL("../components/analytics-consent.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(root, /googletagmanager|gtag\(/);
  assert.ok(consent.indexOf('if (!ready || choice !== "allow") return') < consent.indexOf("document.head.append(script)"));
  assert.match(consent, /send_page_view: false/);
  assert.match(consent, /analyticsUrl\(location.href\)/);
});

test("English-only article directs other languages to their blog index", () => {
  const article = "/blog/us-passport-photo-requirements";
  assert.deepEqual(languageDestination(article, "en"), { href:article, fallback:false });
  assert.deepEqual(languageDestination(article, "ko"), { href:"/ko/blog", fallback:true });
  assert.deepEqual(languageDestination(article, "ja"), { href:"/ja/blog", fallback:true });
  assert.deepEqual(languageDestination("/ko/unit-converter", "ja"), { href:"/ja/unit-converter", fallback:false });
  assert.deepEqual(languageDestination("/ja", "en"), { href:"/", fallback:false });
});
