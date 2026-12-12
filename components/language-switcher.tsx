"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale, Messages } from "@/lib/i18n";
import { languageDestination, isEnglishOnlyArticle } from "@/lib/language-destination";

const localeLabels: Record<Locale, string> = { en: "English", ko: "한국어", ja: "日本語" };

export function LanguageSwitcher({ locale, messages }: { locale: Locale; messages: Messages }) {
  const pathname = usePathname();
  return (
    <details className="language-switcher">
      <summary aria-label={`${messages.nav.language}: ${localeLabels[locale]}`}>
        <span aria-hidden="true">🌐</span>
        <span>{localeLabels[locale]}</span>
      </summary>
      <nav className="language-menu" aria-label={messages.nav.language}>
        {isEnglishOnlyArticle(pathname) && <p>This article is available in English only.</p>}
        {Object.entries(localeLabels).map(([value, label]) => {
          const destination = languageDestination(pathname, value);
          return (
          <Link
            key={value}
            href={destination.href}
            hrefLang={value}
            lang={value}
            aria-current={value === locale ? "page" : undefined}
          >
            {destination.fallback ? (value === "ko" ? "한국어 블로그 목록" : "日本語ブログ一覧") : label}
          </Link>
          );
        })}
      </nav>
    </details>
  );
}
