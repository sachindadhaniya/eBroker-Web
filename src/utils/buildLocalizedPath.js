import { looksLikeLanguageCode } from "./languageShape.js";

const isExternalOrAnchor = (href) => {
  return (
    /^https?:\/\//i.test(href) ||
    href.startsWith("//") ||
    href.startsWith("#")
  );
};

export const buildLocalizedPath = ({
  href,
  lang,
  countrySlug,
  defaultLang = "en",
  mode = "ssr",
  knownCountrySlugs,
}) => {
  const safeHref = href || "/";
  if (isExternalOrAnchor(safeHref)) return safeHref;

  // The agent panel isn't country-scoped (its country switch is hidden), so its links never carry a country segment.
  const isAgentArea = /^\/?agent(\/|\?|#|$)/.test(safeHref);
  const normalizedCountry = !isAgentArea && countrySlug && countrySlug !== "all" ? countrySlug : "all";
  const isDefaultLang = lang === defaultLang;
  const isAllCountry = normalizedCountry === "all";

  // Static export follows the same omit rules as SSR (its rewrites and .htaccess map the omitted segments back), with one exception: a country added after the export whose slug looks like a language code (/usa/x) can't be told from a language in the short form, so it keeps its explicit lang segment
  const isCountryUnknownToExport =
    mode === "static" &&
    Array.isArray(knownCountrySlugs) &&
    !isAllCountry &&
    !knownCountrySlugs.includes(normalizedCountry) &&
    looksLikeLanguageCode(normalizedCountry);
  const prefixSegments = [];
  if (!isDefaultLang || isCountryUnknownToExport) prefixSegments.push(lang);
  if (!isAllCountry) prefixSegments.push(normalizedCountry);

  if (prefixSegments.length === 0) return safeHref;

  const restPath = safeHref.startsWith("/") ? safeHref : `/${safeHref}`;
  const prefix = `/${prefixSegments.join("/")}`;
  return restPath === "/" ? `${prefix}/` : `${prefix}${restPath}`;
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { buildLocalizedPath };
}
