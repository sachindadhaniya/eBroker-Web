import { NextResponse } from "next/server";
import { resolveProxyRewrite } from "@/utils/resolveProxyRewrite";
import { resolveCanonicalRedirect } from "@/utils/resolveCanonicalRedirect";
import frozenManifest from "@/lib/localeManifest.generated.json";
import { getLocaleManifest } from "@/lib/localeManifestCache";

const STATIC_ASSET_EXT_RE = /\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|woff|woff2|map|json|txt|xml|xsl)$/i;

// Real top-level directories/pages under pages/ (outside pages/[lang]/[country]/).
// Any multi-segment path whose first segment is NOT a valid lang, country, "all",
// or one of these real routes would otherwise fall through into Next.js's
// dynamic pages/[lang]/[country]/... catch-all, creating an infinite SSR crawl trap.
const TOP_LEVEL_STATIC_ROUTES = new Set([
  "about-us",
  "advertise-with-us",
  "agencies",
  "agency",
  "agent",
  "agent-details",
  "ai-fintech-hub",
  "all",
  "all-personalized-feeds",
  "api",
  "article-details",
  "articles",
  "bank-auctions",
  "become-agency",
  "become-agency-form",
  "become-agent",
  "become-agent-form",
  "become-builder",
  "become-builder-form",
  "builder",
  "builder-team",
  "calculators",
  "categories",
  "compare-properties",
  "contact-us",
  "developer",
  "developers",
  "faqs",
  "global-proptech-lab",
  "group-buy",
  "home-services",
  "jantri-rates",
  "land-legal",
  "localities",
  "marketplace",
  "more-pages",
  "my-booked-home",
  "my-project",
  "my-property",
  "nri-corner",
  "owner",
  "partners",
  "payment",
  "pg-coliving",
  "post-property",
  "privacy-policy",
  "project-details",
  "projects",
  "properties",
  "properties-on-map",
  "property-details",
  "property-intelligence",
  "redevelopment-jv",
  "rent-agreement",
  "rera-verify",
  "search",
  "service-provider",
  "societies",
  "subscription-plan",
  "tax-tds",
  "terms-and-conditions",
  "user",
  "404",
  "500",
]);

const TRAP_SUBROUTE_SEGMENTS = new Set([
  "about-us",
  "agent-details",
  "article-details",
  "become-agency",
  "become-agent",
  "become-builder",
  "categories",
  "contact-us",
  "faqs",
  "privacy-policy",
  "project-details",
  "properties",
  "properties-on-map",
  "property-details",
  "search",
  "subscription-plan",
  "terms-and-conditions",
]);

const REAL_NESTED_PREFIXES = new Set([
  "agencies",
  "agency",
  "agent",
  "all",
  "api",
  "builder",
  "builder-team",
  "developer",
  "developers",
  "localities",
  "marketplace",
  "more-pages",
  "my-project",
  "my-property",
  "owner",
  "projects",
  "properties",
  "service-provider",
  "societies",
  "user",
]);

function fast404Response() {
  return new NextResponse("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (STATIC_ASSET_EXT_RE.test(pathname)) {
    return NextResponse.next();
  }

  // 0. Legacy WordPress / Houzez 301 Permanent Redirects (Zero SEO Loss)
  // Exclude actual Next.js collection routes under /properties/*
  const RESERVED_PROPERTY_COLLECTIONS = new Set([
    "most-viewed-properties",
    "most-viewed",
    "most-favourite-properties",
    "most-favorite-properties",
    "most-fav-properties",
    "most-favourited",
    "most-favorite",
    "properties-nearby-city",
    "nearby",
    "nearby-city",
    "featured-properties",
    "featured",
    "properties-on-map",
    "map",
    "city",
    "categories",
    "category",
    "premium",
    "promoted",
    "all",
  ]);
  const houzezPropertyMatch = pathname.match(/^\/propert(?:y|ies)\/([^\/]+)\/?$/i);
  if (houzezPropertyMatch && houzezPropertyMatch[1]) {
    const slug = houzezPropertyMatch[1];
    if (!RESERVED_PROPERTY_COLLECTIONS.has(slug.toLowerCase())) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = `/property-details/${slug}/`;
      return NextResponse.redirect(redirectUrl, 301);
    }
  }

  const houzezProjectMatch = pathname.match(/^\/project\/([^\/]+)\/?$/i);
  if (houzezProjectMatch && houzezProjectMatch[1]) {
    const slug = houzezProjectMatch[1];
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/project-details/${slug}/`;
    return NextResponse.redirect(redirectUrl, 301);
  }

  const manifest = await getLocaleManifest(frozenManifest);
  const languageCodes = manifest.languageCodes || [];
  const countrySlugs = manifest.countrySlugs || [];
  const defaultLang = manifest.defaultLang || "en";
  const pageNames = manifest.pageNames || [];

  // 1. Check for 301 Canonical Redirect (omitting defaultLang and "all" country)
  const canonicalPath = resolveCanonicalRedirect({
    pathname,
    languageCodes,
    countrySlugs,
    defaultLang,
    pageNames,
  });

  if (canonicalPath && canonicalPath !== pathname) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = canonicalPath;
    return NextResponse.redirect(redirectUrl, 301);
  }

  // 2. Check for Internal Rewrite (mapping canonical short path to underlying pages/[lang]/[country]/...)
  const rewritten = resolveProxyRewrite({
    pathname,
    languageCodes,
    countrySlugs,
    defaultLang,
    pageNames,
  });

  if (!rewritten || rewritten === pathname) {
    // 3. Block infinite [lang]/[country] catch-all crawl traps before they hit SSR / API.
    if (!pathname.startsWith("/_next/") && !pathname.startsWith("/api/")) {
      const segments = pathname.split("/").filter(Boolean);
      if (segments.length >= 2) {
        const first = segments[0].toLowerCase();
        const firstIsLang = languageCodes.includes(first);
        const firstIsCountry = first === "all" || countrySlugs.includes(first);

        if (!firstIsLang && !firstIsCountry) {
          if (!TOP_LEVEL_STATIC_ROUTES.has(first)) {
            return fast404Response();
          }
          if (
            segments.length >= 3 &&
            !REAL_NESTED_PREFIXES.has(first) &&
            TRAP_SUBROUTE_SEGMENTS.has(segments[2].toLowerCase())
          ) {
            return fast404Response();
          }
        }
      }
    }
    return NextResponse.next();
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = rewritten;
  return NextResponse.rewrite(rewriteUrl);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|sitemap.xsl|robots.txt|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|woff|woff2|map|json|txt|xml|xsl)$).*)",
  ],
};

