"use strict";

const fs = require("fs");
const path = require("path");

const SLUG_PATTERN = /^[a-z0-9-]+$/;
const LANG_PATTERN = /^[A-Za-z0-9_-]+$/;
const PAGE_PATTERN = /^[A-Za-z0-9_-]+$/;
// Keep in sync with src/utils/languageShape.js (a test checks it)
const LANGUAGE_CODE_SHAPE = "[A-Za-z]{2,3}";

const namedCountries = (countrySlugs) => countrySlugs.filter((slug) => slug !== "all");

// Slugs and codes are embedded in regexes (Next rewrites and Apache), so anything unexpected must stop the export instead of silently mis-routing
const assertStaticManifest = ({ languageCodes = [], countrySlugs = [], defaultLang }, pageNames = []) => {
  if (!defaultLang || !languageCodes.includes(defaultLang)) {
    throw new Error(`Static export: default language "${defaultLang}" is not in the language list`);
  }
  const badLang = languageCodes.find((code) => !LANG_PATTERN.test(code));
  if (badLang) throw new Error(`Static export: language code "${badLang}" has unsafe characters`);

  const badPage = pageNames.find((name) => !PAGE_PATTERN.test(name));
  if (badPage) throw new Error(`Static export: page name "${badPage}" can't be used in the generated routing rules`);

  const langPageClash = languageCodes.find((code) => pageNames.includes(code));
  if (langPageClash) throw new Error(`Static export: language code "${langPageClash}" clashes with a top-level page name`);

  const countries = namedCountries(countrySlugs);
  const badSlug = countries.find((slug) => !SLUG_PATTERN.test(slug));
  if (badSlug) throw new Error(`Static export: country slug "${badSlug}" must match ${SLUG_PATTERN}`);

  const overlap = countries.find((slug) => languageCodes.includes(slug));
  if (overlap) throw new Error(`Static export: country slug "${overlap}" overlaps a language code`);

  const pageClash = countries.find((slug) => pageNames.includes(slug));
  if (pageClash) throw new Error(`Static export: country slug "${pageClash}" clashes with a top-level page name`);
};

// Which of the three kinds a URL's first segment is can only be decided from data fixed at build time: page names and country slugs. Languages are the open set (an admin can add one after the export), so any other first segment is treated as a language
const routingLists = ({ countrySlugs, pageNames = [] }) => ({
  countries: ["all", ...namedCountries(countrySlugs)].join("|"),
  pages: pageNames.join("|"),
});

// Next runs every beforeFiles rule in order on the browser, each on the previous result, so a rule must never match its own or an earlier rule's destination. Complete /lang/country/... URLs match no rule on purpose
const buildStaticRewrites = ({ languageCodes = [], countrySlugs, defaultLang, pageNames }) => {
  const { countries, pages } = routingLists({ countrySlugs, pageNames });
  // A first segment the export doesn't know and that can't be a language code is a country added after the build
  const notCountryOrLang = [pages, countries, languageCodes.join("|"), "_next", "api", "404"].filter(Boolean).join("|");
  const unknownCountry = `(?!(?:${notCountryOrLang})(?:/|$))(?!${LANGUAGE_CODE_SHAPE}(?:/|$))[A-Za-z0-9_-]+`;
  const reserved = [pages, countries, "_next", "api", "404"].filter(Boolean).join("|");
  const lang = `(?!(?:${reserved})(?:/|$))[A-Za-z0-9_-]+`;
  return [
    // The client router appends (/)? to every source, which a bare "/" source can never match, so root is expressed with an optional param
    { source: "/:root(index)?", destination: `/${defaultLang}/all` },
    // Default language omitted: /india/properties
    { source: `/:country(${countries})/:path*`, destination: `/${defaultLang}/:country/:path*` },
    // Both omitted: /properties
    { source: `/:path((?:${pages})(?:/.*)?)`, destination: `/${defaultLang}/all/:path` },
    // Default language omitted, country added after the export: /united-kingdom/properties
    { source: `/:country(${unknownCountry})`, destination: `/${defaultLang}/:country` },
    { source: `/:country(${unknownCountry})/:path((?!.*\\.[A-Za-z0-9]{2,5}$).+)`, destination: `/${defaultLang}/:country/:path` },
    // Country omitted: /ar and /ar/properties. Telling a country from a page after the lang uses the page list (fixed at build time), so /ar/<new country>/... is already complete and stays untouched
    { source: `/:lang(${lang})`, destination: "/:lang/all" },
    { source: `/:lang(${lang})/:path((?:${pages})(?:/.*)?)`, destination: "/:lang/all/:path" },
  ];
};

const buildStaticHtaccessPrelude = ({ languageCodes = [], countrySlugs, defaultLang, pageNames }) => {
  const named = namedCountries(countrySlugs);
  const { countries, pages } = routingLists({ countrySlugs, pageNames });
  const notPageOrCountry = `(?!(?:${[pages, countries].filter(Boolean).join("|")})/)`;
  const lines = [
    "# --- generated at build time by scripts/static-export-routing.js ---",
    "# The default language and the all-countries scope are left out of public URLs (same rules as SSR); these rules map them back onto the /lang/country/... shape the rules below expect.",
    "# A first segment is a known page name, a known country, or else a language, so languages added after the export keep working.",
    "",
    "# 1. Redirect explicit URLs that carry a redundant segment to the short form. THE_REQUEST is the browser's original request line, so the internal rewrites in rules 2-4 can never loop back here.",
    `RewriteCond %{THE_REQUEST} \\s/${defaultLang}/`,
    `RewriteRule ^${defaultLang}/all/?$ / [R=301,L]`,
    `RewriteCond %{THE_REQUEST} \\s/${defaultLang}/`,
    `RewriteRule ^${defaultLang}/all/(.+)$ /$1 [R=301,L]`,
  ];
  lines.push(
    "RewriteCond %{THE_REQUEST} \\s/all(?:/|\\s|\\?)",
    "RewriteRule ^all/?$ / [R=301,L]",
    "RewriteCond %{THE_REQUEST} \\s/all/",
    "RewriteRule ^all/(.+)$ /$1 [R=301,L]"
  );
  if (named.length > 0) {
    lines.push(
      `RewriteCond %{THE_REQUEST} \\s/${defaultLang}/`,
      `RewriteRule ^${defaultLang}/(${named.join("|")})(/.*)?$ /$1$2 [R=301,L]`
    );
  }
  lines.push(
    `RewriteCond %{THE_REQUEST} \\s/(?!${defaultLang}/)${notPageOrCountry}[A-Za-z0-9_-]+/all(?:/|\\s|\\?)`,
    `RewriteRule ^(?!${defaultLang}/)${notPageOrCountry}([A-Za-z0-9_-]+)/all/?$ /$1/ [R=301,L]`,
    `RewriteCond %{THE_REQUEST} \\s/(?!${defaultLang}/)${notPageOrCountry}[A-Za-z0-9_-]+/all(?:/|\\s|\\?)`,
    `RewriteRule ^(?!${defaultLang}/)${notPageOrCountry}([A-Za-z0-9_-]+)/all/(.+)$ /$1/$2 [R=301,L]`,
    "",
    "# 2. Root is the default-language, all-countries home (runs before DirectoryIndex, so out/index.html is never served).",
    `RewriteRule ^$ ${defaultLang}/all/ [L]`,
    "",
    "# 3. Known page or country first: put the default language back (and all when the country is omitted too).",
    `RewriteRule ^(${pages})(/.*)?$ ${defaultLang}/all/$1$2 [L]`,
    `RewriteRule ^(${countries})(/.*)?$ ${defaultLang}/$1$2 [L]`,
    "",
    "# 3b. A first segment the export doesn't know that can't be a language code is a country added after the build.",
    "RewriteCond %{REQUEST_FILENAME} !-f",
    "RewriteCond %{REQUEST_FILENAME} !-d",
    `RewriteRule ^(?!(?:${[languageCodes.join("|"), pages, countries, "404"].filter(Boolean).join("|")})(?:/|$))(?!${LANGUAGE_CODE_SHAPE}(?:/|$))([A-Za-z0-9_-]+)(/.*)?$ ${defaultLang}/$1$2 [L]`,
    "",
    "# 4. Anything else is a language. Country omitted: put all back when the next segment is a page; a URL that names a country there (known or added later) is complete. Existing files and folders are never rewritten.",
    "RewriteCond %{REQUEST_FILENAME} !-f",
    "RewriteCond %{REQUEST_FILENAME} !-d",
    "RewriteRule ^([A-Za-z0-9_-]+)/?$ $1/all/ [L]",
    "RewriteCond %{REQUEST_FILENAME} !-f",
    "RewriteCond %{REQUEST_FILENAME} !-d",
    `RewriteRule ^([A-Za-z0-9_-]+)/(?=(?:${pages})(?:/|$))(.+)$ $1/all/$2 [L]`,
    "# --- end generated ---",
    ""
  );
  return lines.join("\n");
};

const injectHtaccessPrelude = (htaccessText, prelude) => {
  if (!htaccessText.includes("RewriteBase /")) {
    throw new Error("Static export: .htaccess has no `RewriteBase /` line to inject the locale prelude after");
  }
  return htaccessText.replace("RewriteBase /\n", `RewriteBase /\n${prelude}`);
};

const listTopLevelPageNames = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .map((entry) => (entry.isDirectory() ? entry.name : path.parse(entry.name).name))
    .filter((name) => name !== "index");

module.exports = {
  LANGUAGE_CODE_SHAPE,
  assertStaticManifest,
  buildStaticRewrites,
  buildStaticHtaccessPrelude,
  injectHtaccessPrelude,
  listTopLevelPageNames,
};
