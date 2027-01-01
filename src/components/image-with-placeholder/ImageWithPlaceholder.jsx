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

const _failedImageUrls = new Set();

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
  const effectiveSrc = realSrc && !(typeof realSrc === "string" && _failedImageUrls.has(realSrc)) ? realSrc : null;

  // Initialize directly with effectiveSrc (falling back to fallbackSrc) so native <Image loading="lazy">
  // controls network fetching without an eager new window.Image() preloader defeating lazy loading.
  const [currentSrc, setCurrentSrc] = useState(effectiveSrc || fallbackSrc);

  useEffect(() => {
    setCurrentSrc(effectiveSrc || fallbackSrc);
  }, [effectiveSrc, fallbackSrc]);

  const isPlaceholder = currentSrc === fallbackSrc;
  const resolvedImageSrc = currentSrc || fallbackSrc || DefaultLogo;
  const shouldUnoptimize =
    unoptimized !== undefined
      ? unoptimized
      : typeof resolvedImageSrc === "string" &&
        /^https?:\/\//i.test(resolvedImageSrc) &&
        (process.env.NODE_ENV === "development" || !resolvedImageSrc.includes("square29.in"));
  const resolvedSizes = fill
    ? restProps.sizes || "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    : restProps.sizes;

  return (
    <Image
      src={resolvedImageSrc}
      alt={alt}
      {...(fill ? { fill: true } : { width, height })}
      {...(resolvedSizes ? { sizes: resolvedSizes } : {})}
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
        if (typeof currentSrc === "string") {
          _failedImageUrls.add(currentSrc);
        }
        if (currentSrc !== fallbackSrc && fallbackSrc && !(typeof fallbackSrc === "string" && _failedImageUrls.has(fallbackSrc))) {
          setCurrentSrc(fallbackSrc);
        } else if (currentSrc !== DefaultLogo) {
          setCurrentSrc(DefaultLogo);
        }
      }}
      className={`${isPlaceholder ? "opacity-40 !object-contain" : ""} ${className} `}
    />
  );

}

