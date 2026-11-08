const assert = require("assert");
const { resolveCanonicalRedirect } = require("../src/utils/resolveCanonicalRedirect");
const { resolveProxyRewrite } = require("../src/utils/resolveProxyRewrite");
const { buildLocalizedPath } = require("../src/utils/buildLocalizedPath");
const manifest = require("../src/lib/localeManifest.generated.json");

const { languageCodes, countrySlugs, defaultLang, pageNames } = manifest;

console.log("=== Running SEO Routing & Canonical Redirect Tests ===");

// 1. Canonical 301 Redirect Tests
const redirectCases = [
  // Redundant default language + all country combinations
  { input: "/en/all", expected: "/" },
  { input: "/en/all/", expected: "/" },
  { input: "/en/all/properties", expected: "/properties" },
  { input: "/en/all/properties/", expected: "/properties/" },
  { input: "/en/all/about-us", expected: "/about-us" },

  // Redundant default language with specific country
  { input: "/en/india", expected: "/india" },
  { input: "/en/india/", expected: "/india/" },
  { input: "/en/india/properties", expected: "/india/properties" },
  { input: "/en/india/properties/", expected: "/india/properties/" },

  // Redundant default language alone (country omitted)
  { input: "/en", expected: "/" },
  { input: "/en/", expected: "/" },
  { input: "/en/properties", expected: "/properties" },
  { input: "/en/properties/", expected: "/properties/" },

  // Redundant "all" country with non-default language
  { input: "/ar/all", expected: "/ar" },
  { input: "/ar/all/", expected: "/ar/" },
  { input: "/ar/all/properties", expected: "/ar/properties" },
  { input: "/ar/all/properties/", expected: "/ar/properties/" },

  // Redundant "all" country alone
  { input: "/all", expected: "/" },
  { input: "/all/", expected: "/" },
  { input: "/all/properties", expected: "/properties" },
  { input: "/all/properties/", expected: "/properties/" },
  { input: "/all/en/properties", expected: "/properties" },
  { input: "/all/ar/properties", expected: "/ar/properties" },

  // Swapped country and language
  { input: "/india/en/properties", expected: "/india/properties" },
  { input: "/india/ar/properties", expected: "/ar/india/properties" },
  { input: "/india/all/properties", expected: "/india/properties" },

  // Canonical paths must NOT redirect (return null)
  { input: "/", expected: null },
  { input: "/properties", expected: null },
  { input: "/properties/", expected: null },
  { input: "/india", expected: null },
  { input: "/india/", expected: null },
  { input: "/india/properties", expected: null },
  { input: "/india/properties/", expected: null },
  { input: "/ar", expected: null },
  { input: "/ar/", expected: null },
  { input: "/ar/properties", expected: null },
  { input: "/ar/properties/", expected: null },
  { input: "/ar/india", expected: null },
  { input: "/ar/india/properties", expected: null },

  // Non-localized paths must NOT redirect
  { input: "/calculators", expected: null },
  { input: "/bank-auctions", expected: null },
  { input: "/rera-verify", expected: null },
];

let redirectPassed = 0;
for (const tc of redirectCases) {
  const result = resolveCanonicalRedirect({
    pathname: tc.input,
    languageCodes,
    countrySlugs,
    defaultLang,
  });
  assert.strictEqual(
    result,
    tc.expected,
    `Canonical redirect failed for ${tc.input}: expected ${tc.expected}, got ${result}`
  );
  redirectPassed++;
}
console.log(`✓ Passed ${redirectPassed} canonical redirect test cases.`);

// 2. Proxy Rewrite Tests
const rewriteCases = [
  // Root / rewrites to /[defaultLang]/all/
  { input: "/", expected: "/en/all/" },

  // Omitted lang & country: /properties rewrites to /en/all/properties
  { input: "/properties", expected: "/en/all/properties" },
  { input: "/properties/", expected: "/en/all/properties/" },
  { input: "/about-us", expected: "/en/all/about-us" },
  { input: "/search", expected: "/en/all/search" },

  // Country present, default lang omitted: /india/properties rewrites to /en/india/properties
  { input: "/india", expected: "/en/india" },
  { input: "/india/", expected: "/en/india/" },
  { input: "/india/properties", expected: "/en/india/properties" },
  { input: "/india/properties/", expected: "/en/india/properties/" },

  // Non-default lang present, country "all" omitted: /ar/properties rewrites to /ar/all/properties
  { input: "/ar", expected: "/ar/all" },
  { input: "/ar/", expected: "/ar/all/" },
  { input: "/ar/properties", expected: "/ar/all/properties" },
  { input: "/ar/properties/", expected: "/ar/all/properties/" },

  // Both lang and country present: /ar/india/properties (no rewrite needed, matches pages/[lang]/[country])
  { input: "/ar/india/properties", expected: null },

  // Top-level unlocalized routes must NOT be rewritten
  { input: "/calculators", expected: null },
  { input: "/bank-auctions", expected: null },
  { input: "/rera-verify", expected: null },

  // _next/data requests
  { input: "/_next/data/test123/properties.json", expected: "/_next/data/test123/en/all/properties.json" },
  { input: "/_next/data/test123/india/properties.json", expected: "/_next/data/test123/en/india/properties.json" },
  { input: "/_next/data/test123/ar/properties.json", expected: "/_next/data/test123/ar/all/properties.json" },
  { input: "/_next/data/test123/calculators.json", expected: null },
];

let rewritePassed = 0;
for (const tc of rewriteCases) {
  const result = resolveProxyRewrite({
    pathname: tc.input,
    languageCodes,
    countrySlugs,
    defaultLang,
    pageNames,
  });
  assert.strictEqual(
    result,
    tc.expected,
    `Proxy rewrite failed for ${tc.input}: expected ${tc.expected}, got ${result}`
  );
  rewritePassed++;
}
console.log(`✓ Passed ${rewritePassed} proxy rewrite test cases.`);

// 3. buildLocalizedPath Omit Rules in SEO / SSR mode
const pathCases = [
  // Default lang ("en") and "all" country: both omitted
  { href: "/properties", lang: "en", country: "all", expected: "/properties" },
  { href: "/", lang: "en", country: "all", expected: "/" },
  { href: "/about-us", lang: "en", country: "all", expected: "/about-us" },

  // Default lang ("en") and specific country ("india"): lang omitted, country kept
  { href: "/properties", lang: "en", country: "india", expected: "/india/properties" },
  { href: "/", lang: "en", country: "india", expected: "/india/" },

  // Non-default lang ("ar") and "all" country: country omitted, lang kept
  { href: "/properties", lang: "ar", country: "all", expected: "/ar/properties" },
  { href: "/", lang: "ar", country: "all", expected: "/ar/" },

  // Non-default lang ("ar") and specific country ("india"): both kept
  { href: "/properties", lang: "ar", country: "india", expected: "/ar/india/properties" },
  { href: "/", lang: "ar", country: "india", expected: "/ar/india/" },
];

let pathPassed = 0;
for (const tc of pathCases) {
  const result = buildLocalizedPath({
    href: tc.href,
    lang: tc.lang,
    countrySlug: tc.country,
    defaultLang,
    mode: "ssr",
  });
  assert.strictEqual(
    result,
    tc.expected,
    `buildLocalizedPath failed for (${tc.href}, ${tc.lang}, ${tc.country}): expected ${tc.expected}, got ${result}`
  );
  pathPassed++;
}
console.log(`✓ Passed ${pathPassed} buildLocalizedPath test cases.`);

console.log("\nALL SEO ROUTING AND CANONICAL REDIRECT TESTS PASSED!");
