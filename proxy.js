import { NextResponse } from "next/server";
import { resolveProxyRewrite } from "@/utils/resolveProxyRewrite";
import frozenManifest from "@/lib/localeManifest.generated.json";
import { getLocaleManifest } from "@/lib/localeManifestCache";

export async function proxy(request) {
  if (process.env.NEXT_PUBLIC_SEO !== "true") {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  const manifest = await getLocaleManifest(frozenManifest);
  const rewritten = resolveProxyRewrite({
    pathname,
    languageCodes: manifest.languageCodes,
    countrySlugs: manifest.countrySlugs,
    defaultLang: manifest.defaultLang || "en",
  });

  if (!rewritten) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = rewritten;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|sitemap.xsl|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|json|txt|xml|xsl)$).*)",
  ],
};
