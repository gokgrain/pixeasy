const englishOnlyArticles = new Set(["/blog/us-passport-photo-requirements"]);

export function languageDestination(pathname: string, locale: string) {
  const suffix = pathname.replace(/^\/(ko|ja)(?=\/|$)/, "").replace(/\/$/, "");
  const fallback = locale !== "en" && englishOnlyArticles.has(suffix);
  return { href: locale === "en" ? suffix || "/" : "/" + locale + (fallback ? "/blog" : suffix), fallback };
}

export function isEnglishOnlyArticle(pathname: string) {
  return englishOnlyArticles.has(pathname);
}
