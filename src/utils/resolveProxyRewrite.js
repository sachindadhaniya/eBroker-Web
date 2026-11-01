export const resolveProxyRewrite = ({ pathname, languageCodes = [], countrySlugs = [], defaultLang = "en" }) => {
  if (
    pathname.startsWith("/_next/static") ||
    pathname.startsWith("/_next/image") ||
    pathname.startsWith("/api")
  ) {
    return null;
  }

  // Handle _next/data requests if unnormalized
  const dataMatch = pathname.match(/^\/_next\/data\/([^/]+)\/(.*)\.json$/);
  if (dataMatch) {
    const buildId = dataMatch[1];
    const rawInner = "/" + dataMatch[2];
    const rewrittenInner = resolveProxyRewrite({
      pathname: rawInner,
      languageCodes,
      countrySlugs,
      defaultLang,
    });
    if (!rewrittenInner) return null;
    const cleanInner = rewrittenInner.replace(/\/$/, "");
    return `/_next/data/${buildId}${cleanInner}.json`;
  }

  // Static files with extensions (e.g. .ico, .xml, .png, .json, .txt, .xsl, etc.)
  if (/\.[a-zA-Z0-9]+$/.test(pathname)) {
    return null;
  }

  const hasTrailingSlash = pathname.endsWith("/");
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return `/${defaultLang}/all/`;
  }

  const isCountrySegment = (segment) => segment === "all" || countrySlugs.includes(segment);

  const [first, ...rest] = segments;
  const isLang = languageCodes.includes(first);
  const isCountry = isCountrySegment(first);
  const trailing = hasTrailingSlash ? "/" : "";

  // Case 1: First segment is language
  if (isLang) {
    const second = rest[0];
    const secondIsCountry = second && isCountrySegment(second);
    if (secondIsCountry) {
      // Both lang and country already present: /ar/india/... or /en/all/...
      return null;
    }
    // Lang present, country omitted -> use "all"
    const remaining = rest.join("/");
    return `/${first}/all${remaining ? `/${remaining}` : ""}${trailing}`;
  }

  // Case 2: First segment is country
  if (isCountry) {
    const second = rest[0];
    const secondIsLang = second && languageCodes.includes(second);
    if (secondIsLang) {
      // Swapped: /india/ar/... -> rewrite to /ar/india/...
      const remaining = rest.slice(1).join("/");
      return `/${second}/${first}${remaining ? `/${remaining}` : ""}${trailing}`;
    }
    // Country present, lang omitted -> use defaultLang
    const remaining = rest.join("/");
    return `/${defaultLang}/${first}${remaining ? `/${remaining}` : ""}${trailing}`;
  }

  // Case 3: Neither language nor country is present (e.g. /properties/, /about-us/, /property-details/slug/)
  // Both omitted -> use defaultLang and "all"
  const remaining = segments.join("/");
  return `/${defaultLang}/all/${remaining}${trailing}`;
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { resolveProxyRewrite };
}
