/**
 * Extracts the clean path without locale (language code) and country prefix.
 *
 * Examples:
 *   /properties/ -> /properties/
 *   /en/all/properties/ -> /properties/
 *   /ar/all/properties/ -> /properties/
 *   /india/properties/ -> /properties/
 *   /ar/india/properties/ -> /properties/
 *   /all/articles/ -> /articles/
 *   /ar/all/articles/ -> /articles/
 *   /about-us/ -> /about-us/
 */
// Static export passes `pageNames` (top-level routes, fixed at build time) so a language or country added after the export is still recognized: a first segment that is neither a page nor a country (known, or not shaped like a language code) is a language, and the segment after a language is a country unless it is a page. Without it, only the known codes/slugs are recognized (SSR behavior).
import { looksLikeLanguageCode } from "./languageShape.js";

export function extractPathWithoutLocale(asPath, languageCodes = [], countrySlugs = [], pageNames = null) {
  if (!asPath) return "/";
  const cleanPath = asPath.split(/[?#]/)[0];
  const segments = cleanPath.split("/").filter(Boolean);
  if (segments.length === 0) return "/";

  const isCountry = (s) => s === "all" || countrySlugs.includes(s);
  const isLang = (s) => languageCodes.includes(s);

  let dropCount = 0;
  const [first, second] = segments;

  if (pageNames) {
    if (pageNames.includes(first)) {
      dropCount = 0;
    } else if (isCountry(first) || (!isLang(first) && !looksLikeLanguageCode(first))) {
      // a slug that can't be a language code is a country added after the export
      dropCount = 1;
    } else {
      dropCount = second && !pageNames.includes(second) ? 2 : 1;
    }
  } else if (isLang(first)) {
    // /ar/india/properties or /ar/all/properties -> drop both; /ar/properties -> drop only the lang
    dropCount = second && isCountry(second) ? 2 : 1;
  } else if (isCountry(first)) {
    // /india/ar/properties (swapped) -> drop both; /india/properties or /all/properties -> drop the country
    dropCount = second && isLang(second) ? 2 : 1;
  }

  const remaining = segments.slice(dropCount).join("/");
  return remaining ? `/${remaining}/` : "/";
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { extractPathWithoutLocale };
}
