"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import DefaultLogo from "@/assets/logo.png";
import { resolveMediaUrl } from "@/utils/apiBase";

const normalizeSrc = (v) => {
  const src = typeof v === "object" ? v?.src : v;
  if (typeof src === "string") {
    return resolveMediaUrl(src);
  }
  return src;
};

const isValidSrc = (url) => {
  if (!url) return false;
  if (typeof url === "object" && url?.src) return true;
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("data:image/") || trimmed.startsWith("blob:")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export default function ImageWithPlaceholder({
  src,
  alt = "",
  height = 1920,
  width = 1080,
  fill = false,
  className = "",
  priority = false,
  blurDataURL,
  loading = "lazy",
  onError,
  unoptimized,
  ...restProps
}) {
  // Prefer react-query cache (SSR-prefetched, matches client's first render) over Redux (only populated post-mount, see Header.jsx) — mismatch here caused hydration errors on every webSettings-derived placeholder/fallback image, not just the header logo.
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;
  const fallbackSrc = normalizeSrc(webSettings?.web_placeholder_logo || DefaultLogo);
  const rawSrc = normalizeSrc(src);
  const cleanSrc = typeof rawSrc === "string" ? rawSrc.trim() : rawSrc;
  const isCleanValid = isValidSrc(cleanSrc);
  const realSrc = isCleanValid ? cleanSrc : null;

  // Priority (LCP) images must render their real src immediately so the browser preloads it from initial HTML; a placeholder first would make Next.js preload that instead.
  const [currentSrc, setCurrentSrc] = useState(
    priority ? realSrc || fallbackSrc : blurDataURL || fallbackSrc
  );
  const [isLoading, setIsLoading] = useState(!priority);

  // Priority (LCP) images: ensure currentSrc stays in sync if realSrc or fallbackSrc loads asynchronously
  useEffect(() => {
    if (priority) {
      setCurrentSrc(realSrc || fallbackSrc);
      setIsLoading(false);
      return;
    }

    if (!realSrc) {
      setCurrentSrc(fallbackSrc);
      setIsLoading(false);
      return;
    }


    let isCancelled = false;

    const img = new window.Image();
    img.src = cleanSrc;

    img.onload = () => {

      if (isCancelled) return;
      setCurrentSrc(realSrc);

      setIsLoading(false);
    };

    img.onerror = () => {

      if (isCancelled) return;

      setCurrentSrc(fallbackSrc);
      setIsLoading(false);
    };

    return () => {

      isCancelled = true;
    };
  }, [priority, realSrc, fallbackSrc]);

  const isPlaceholder = currentSrc === fallbackSrc;
  const resolvedImageSrc = currentSrc || fallbackSrc || DefaultLogo;
  const shouldUnoptimize =
    unoptimized !== undefined
      ? unoptimized
      : typeof resolvedImageSrc === "string" &&
        /^https?:\/\//i.test(resolvedImageSrc) &&
        !resolvedImageSrc.includes("square29.in");

  return (
    <Image
      src={resolvedImageSrc}
      alt={alt}
      {...(fill ? { fill: true } : { width, height })}
      placeholder={blurDataURL ? "blur" : undefined}
      blurDataURL={blurDataURL}
      loading={priority ? "eager" : loading}
      priority={priority}
      unoptimized={shouldUnoptimize}
      fetchPriority={priority ? "high" : undefined}
      onError={(e) => {
        if (typeof onError === "function") {
          onError(e);
        }
        if (currentSrc !== fallbackSrc && fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else if (currentSrc !== DefaultLogo) {
          setCurrentSrc(DefaultLogo);
        }
      }}
      className={`${isPlaceholder ? "opacity-40 !object-contain" : ""} ${className} `}
    />
  );

}

