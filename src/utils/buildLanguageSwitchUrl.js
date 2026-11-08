import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { extractPathWithoutLocale } from "@/utils/extractPathWithoutLocale";
import manifest from "@/lib/localeManifest.generated.json";
import { staticLocaleArgs, staticPageNames } from "@/utils/staticLocaleArgs";

// Same page, new language/country: lang and country are path segments (/<lang>/<country>/...), so a query param can't switch them.
export const buildLanguageSwitchUrl = (router, newLang, defaultLang = "en", newCountrySlug) => {
  const pathWithoutLocale = extractPathWithoutLocale(
    router.asPath,
    manifest.languageCodes,
    manifest.countrySlugs,
    staticPageNames()
  );
  const targetCountry = newCountrySlug !== undefined ? newCountrySlug : (router.query?.country || "all");
  const newPath = buildLocalizedPath({
    href: pathWithoutLocale,
    lang: newLang,
    countrySlug: targetCountry,
    defaultLang,
    mode: process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr",
    ...staticLocaleArgs(),
  });

  const routeParams = new Set(
    (router.pathname?.match(/\[\.{0,3}(\w+)\]/g) || []).map((m) => m.replace(/[[\].]/g, ""))
  );
  routeParams.add("lang");
  routeParams.add("country");

  const restQuery = Object.entries(router.query || {}).filter(([key]) => !routeParams.has(key));
  const queryString = new URLSearchParams(restQuery).toString();
  return queryString ? `${newPath}?${queryString}` : newPath;
};
