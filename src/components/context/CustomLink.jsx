"use client";
import React, { useMemo } from "react";
import Link from "next/link";
import { useRouteLocale } from "@/hooks/useRouteLocale";
import { useSiteDefaultLanguage } from "@/hooks/useSiteDefaultLanguage";
import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { staticLocaleArgs } from "@/utils/staticLocaleArgs";

/**
 * CustomLink Component
 *
 * A wrapper around Next.js Link component that preserves the current locale
 * and country in navigation using clean path-based routing (omitting default
 * language and "all" country in SEO mode).
 */
export default function CustomLink({
  href,
  passLocale = true,
  children,
  ...props
}) {
  const { activeLang, activeCountrySlug } = useRouteLocale();
  const defaultLang = useSiteDefaultLanguage();
  const mode = process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr";

  const resolvedHref = useMemo(() => {
    if (!href || href === "#" || !passLocale) return href || "#";

    // External URLs, anchors, mailto, tel
    if (
      /^(https?:)?\/\//i.test(href) ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:")
    ) {
      return href;
    }

    const [pathPart, queryPart] = href.split("?");
    const localized = buildLocalizedPath({
      href: pathPart,
      lang: activeLang || defaultLang,
      countrySlug: activeCountrySlug || "all",
      defaultLang,
      mode,
      ...staticLocaleArgs(),
    });

    if (!queryPart) return localized;

    const searchParams = new URLSearchParams(queryPart);
    searchParams.delete("lang");
    searchParams.delete("country");
    const qs = searchParams.toString();
    return qs ? `${localized}?${qs}` : localized;
  }, [href, passLocale, activeLang, activeCountrySlug, defaultLang, mode]);

  return (
    <Link href={resolvedHref} {...props}>
      {children}
    </Link>
  );
}
