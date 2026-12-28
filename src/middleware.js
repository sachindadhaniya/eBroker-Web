import { NextResponse } from "next/server";
import { resolveProxyRewrite } from "@/utils/resolveProxyRewrite";
import { resolveCanonicalRedirect } from "@/utils/resolveCanonicalRedirect";
import frozenManifest from "@/lib/localeManifest.generated.json";
import { getLocaleManifest } from "@/lib/localeManifestCache";

const STATIC_ASSET_EXT_RE = /\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|woff|woff2|map|json|txt|xml|xsl)$/i;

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

