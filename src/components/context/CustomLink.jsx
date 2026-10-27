"use client";
import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useActiveLocale } from "@/hooks/useActiveLocale";

/**
 * CustomLink Component
 *
 * A wrapper around Next.js Link component that preserves the current locale
 * in navigation. This ensures that all internal links maintain the currently
 * selected language.
 */
export default function CustomLink({
  href,
  passLocale = true,
  children,
  ...props
}) {
  const router = useRouter();
  const { lang } = router?.query;

  // SSR-safe: stays "en"/resolvedLocale until mount, then the real Redux value — a raw active_language read can already be truthy (a returning visitor's persisted language) on the client's first render while the server has none, causing a hydration mismatch on every link's href.
  const activeLanguage = useActiveLocale();

  // Helper to extract language code if it is an object
  const getLanguageCode = (val) => {
    if (!val) return "";
    if (typeof val === "object") return val.code || "";
    return val;
  };

  const activeLangCode = getLanguageCode(lang) || getLanguageCode(activeLanguage) || "en";

  return (
    <Link
      href={`${href || "#"}${passLocale ? `${(href && href.includes("?")) ? "&" : "?"}lang=${activeLangCode}` : ""}`}
      locale={activeLangCode}
      {...props}
    >
      {children}
    </Link>
  );
}
