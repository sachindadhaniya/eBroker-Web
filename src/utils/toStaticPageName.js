import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { extractPathWithoutLocale } from "@/utils/extractPathWithoutLocale";

// In a static export the browser path can already be bare (/india/properties) or fully prefixed (/en/india/properties), so strip whatever locale prefix is there before rebuilding the public form
export const toStaticPageName = ({ pageName, lang, countrySlug, defaultLang, languageCodes, countrySlugs, pageNames = null }) => {
  if (!pageName) return pageName;
  const suffixStart = pageName.search(/[?#]/);
  const suffix = suffixStart === -1 ? "" : pageName.slice(suffixStart);
  const barePath = extractPathWithoutLocale(pageName, languageCodes, countrySlugs, pageNames);
  return `${buildLocalizedPath({ href: barePath, lang, countrySlug, defaultLang, mode: "static", knownCountrySlugs: countrySlugs })}${suffix}`;
};
