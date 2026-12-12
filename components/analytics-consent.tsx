"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { analyticsUrl, consentKey, deniedConsent, measurementId } from "@/lib/analytics-consent";
import type { Locale } from "@/lib/i18n";

const labels = {
  en: ["Privacy settings", "Allow optional Google Analytics to help us understand how PixEasy is used?", "Allow analytics", "Decline analytics"],
  ko: ["개인정보 설정", "PixEasy 이용 방식을 파악하기 위한 선택적 Google Analytics 분석을 허용하시겠어요?", "분석 허용", "분석 거부"],
  ja: ["プライバシー設定", "PixEasyの利用状況を把握するため、任意のGoogle Analyticsを許可しますか？", "分析を許可", "分析を拒否"],
};
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  ["ga-disable-G-ZWYP43FQK2"]?: boolean;
};
type Choice = "allow" | "deny" | null;
let initialized = false;
let previousPage = "";

function stopAnalytics() {
  const browser = window as AnalyticsWindow;
  browser[`ga-disable-${measurementId}`] = true;
  if (initialized) browser.gtag?.("consent", "update", deniedConsent);
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (name === "_ga" || name.startsWith("_ga_")) {
      document.cookie = name + "=; Max-Age=0; Path=/";
      document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + location.hostname;
    }
  }
  previousPage = "";
}

export function AnalyticsConsent({ locale }: { locale: Locale }) {
  const [heading, description, allow, deny] = labels[locale];
  const [choice, setChoice] = useState<Choice>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    function readChoice() {
      let saved: string | null = null;
      try { saved = localStorage.getItem(consentKey); } catch { /* Default to no collection. */ }
      if (saved !== "allow") stopAnalytics();
      setChoice(saved === "allow" || saved === "deny" ? saved : null);
      setReady(true);
    }
    queueMicrotask(readChoice);
    function sync(event: StorageEvent) {
      if (event.key === consentKey || event.key === null) readChoice();
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!ready || choice !== "allow") return;
    const browser = window as AnalyticsWindow;
    browser[`ga-disable-${measurementId}`] = false;
    const page = analyticsUrl(location.href);
    const referrer = previousPage || analyticsUrl(document.referrer);
    if (!initialized) {
      const queue = browser.dataLayer ??= [];
      // Keep the arguments object used by Google's gtag queue protocol.
      // eslint-disable-next-line prefer-rest-params
      browser.gtag = function () { queue.push(arguments); };
      browser.gtag("consent", "default", deniedConsent);
      browser.gtag("js", new Date());
    }
    browser.gtag?.("consent", "update", { ...deniedConsent, analytics_storage: "granted" });
    browser.gtag?.("set", { page_location: page, page_referrer: referrer, page_title: document.title });
    if (!initialized) {
      browser.gtag?.("config", measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: page,
        page_referrer: referrer,
      });
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
      document.head.append(script);
      initialized = true;
    }
    if (previousPage !== page) {
      browser.gtag?.("event", "page_view", { page_location: page, page_referrer: referrer });
      previousPage = page;
    }
  }, [choice, pathname, ready]);

  function choose(value: Exclude<Choice, null>) {
    if (value === "deny") stopAnalytics();
    try { localStorage.setItem(consentKey, value); } catch { /* Keep the current-tab choice. */ }
    setChoice(value);
    setEditing(false);
    settingsButton.current?.focus({ preventScroll: true });
  }

  const settingsButton = useRef<HTMLButtonElement>(null);
  const open = ready && (choice === null || editing);
  return <div className="analytics-settings">
    <button ref={settingsButton} type="button" aria-expanded={open} aria-controls="analytics-choice" onClick={() => setEditing(!editing)}>{heading}</button>
    <section className={choice === null ? "analytics-choice analytics-first-choice" : "analytics-choice"} id="analytics-choice" aria-label={heading} hidden={!open}>
      <p>{description}</p>
      <button type="button" onClick={() => choose("allow")}>{allow}</button>
      <button type="button" onClick={() => choose("deny")}>{deny}</button>
    </section>
  </div>;
}
