export const resolveCanonicalRedirect = ({
  pathname,
  languageCodes = [],
  countrySlugs = [],
  defaultLang = "en",
}) => {
  if (
    !pathname ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api")
  ) {
    return null;
  }

  // Static files with extensions (e.g. .ico, .xml, .png, .json, .txt, .xsl, etc.)
  if (/\.[a-zA-Z0-9]+$/.test(pathname)) {
    return null;
  }

  const hasTrailingSlash = pathname.endsWith("/");
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) {
    return null; // Root / is already canonical
  }

  const isCountrySegment = (s) => s === "all" || countrySlugs.includes(s);
  const isLanguageSegment = (s) => languageCodes.includes(s);

  const [first, second, ...rest] = segments;

  // Case 1: First segment is "all" (e.g. /all, /all/, /all/properties, /all/en, /all/ar/properties)
  if (first === "all") {
    if (!second) {
      // /all or /all/ -> /
      return "/";
    }
    if (second === defaultLang) {
      // /all/en or /all/en/properties -> omit both "all" and defaultLang
      const remaining = rest.join("/");
      return remaining ? `/${remaining}${hasTrailingSlash ? "/" : ""}` : "/";
    }
    if (isLanguageSegment(second)) {
      // /all/ar/... -> omit "all", keep "ar": /ar/...
      const remaining = rest.join("/");
      return `/${second}${remaining ? `/${remaining}` : ""}${hasTrailingSlash ? "/" : ""}`;
    }
    // /all/properties -> /properties
    const remaining = [second, ...rest].join("/");
    return `/${remaining}${hasTrailingSlash ? "/" : ""}`;
  }

  // Case 2: First segment is default language (e.g. /en, /en/all, /en/india, /en/properties)
  if (first === defaultLang) {
    if (!second) {
      // /en or /en/ -> /
      return "/";
    }
    if (second === "all") {
      // /en/all or /en/all/properties -> omit both
      const remaining = rest.join("/");
      return remaining ? `/${remaining}${hasTrailingSlash ? "/" : ""}` : "/";
    }
    if (countrySlugs.includes(second)) {
      // /en/india or /en/india/properties -> omit en, keep india
      const remaining = rest.join("/");
      return `/${second}${remaining ? `/${remaining}` : ""}${hasTrailingSlash ? "/" : ""}`;
    }
    // /en/properties (second is a page or other segment, country was omitted) -> omit en: /properties
    const remaining = [second, ...rest].join("/");
    return `/${remaining}${hasTrailingSlash ? "/" : ""}`;
  }

  // Case 3: First segment is a non-default language (e.g. /ar/all, /ar/all/properties)
  if (isLanguageSegment(first)) {
    if (second === "all") {
      // /ar/all or /ar/all/properties -> omit "all": /ar or /ar/properties
      const remaining = rest.join("/");
      return `/${first}${remaining ? `/${remaining}` : ""}${hasTrailingSlash ? "/" : ""}`;
    }
    // /ar/india/... or /ar/properties/... is already canonical
    return null;
  }

  // Case 4: First segment is a specific country slug (e.g. /india/en/properties, /india/ar/properties, /india/all/properties)
  if (countrySlugs.includes(first)) {
    if (second === defaultLang || second === "all") {
      // Swapped or redundant: /india/en/... or /india/all/... -> /india/...
      const remaining = rest.join("/");
      return `/${first}${remaining ? `/${remaining}` : ""}${hasTrailingSlash ? "/" : ""}`;
    }
    if (isLanguageSegment(second)) {
      // Swapped: /india/ar/... -> canonical order is /ar/india/...
      const remaining = rest.join("/");
      return `/${second}/${first}${remaining ? `/${remaining}` : ""}${hasTrailingSlash ? "/" : ""}`;
    }
    // /india/properties or /india is already canonical
    return null;
  }

  return null;
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { resolveCanonicalRedirect };
}

