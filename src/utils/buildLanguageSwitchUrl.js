import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { extractPathWithoutLocale } from "@/utils/extractPathWithoutLocale";
import manifest from "@/lib/localeManifest.generated.json";
import { staticLocaleArgs, staticPageNames } from "@/utils/staticLocaleArgs";

// Same page, new language: lang is a path segment (/ar/<country>/...), so a `?lang=` query can't switch it. Keeps the country and any non-route query params.
export const buildLanguageSwitchUrl = (router, newLang, defaultLang = "en") => {
  const pathWithoutLocale = extractPathWithoutLocale(router.asPath, manifest.languageCodes, manifest.countrySlugs, staticPageNames());
  const newPath = buildLocalizedPath({
    href: pathWithoutLocale,
    lang: newLang,
    countrySlug: router.query?.country || "all",
    defaultLang,
    mode: process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr",
    ...staticLocaleArgs(),
  });

  const routeParams = new Set((router.pathname.match(/\[\.{0,3}(\w+)\]/g) || []).map((m) => m.replace(/[[\].]/g, "")));
  const restQuery = Object.entries(router.query).filter(([key]) => !routeParams.has(key));
  const queryString = new URLSearchParams(restQuery).toString();
  return queryString ? `${newPath}?${queryString}` : newPath;
};
