"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import DefaultLogo from "@/assets/logo.png";

const normalizeSrc = (v) => (typeof v === "object" ? v?.src : v);

const isValidSrc = (url) => {
  if (!url) return false;
  if (typeof url === "object" && url?.src) return true;
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("data:image/")) return true;
  try {
    const parsed = new URL(trimmed, "http://localhost");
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

<<<<<<< HEAD
  const [currentSrc, setCurrentSrc] = useState(
    isCleanValid ? (blurDataURL || cleanSrc) : fallbackSrc
  );
  const [isLoading, setIsLoading] = useState(true);

  // Preload real image in browser to verify network availability
  useEffect(() => {
    if (!isCleanValid || !cleanSrc) {
=======
  // Priority (LCP) images must render their real src immediately so the browser preloads it from initial HTML; a placeholder first would make Next.js preload that instead.
  const [currentSrc, setCurrentSrc] = useState(
    priority ? realSrc || fallbackSrc : blurDataURL || fallbackSrc
  );
  const [isLoading, setIsLoading] = useState(!priority);

  // preload real image (non-priority images only)
  useEffect(() => {
    if (priority) return;

    if (!realSrc) {
>>>>>>> stage/pre-merge-working-tree
      setCurrentSrc(fallbackSrc);
      setIsLoading(false);
      return;
    }

<<<<<<< HEAD
    // Direct local paths and data URIs do not require HTMLImageElement preloading
    if (typeof cleanSrc === "string" && (cleanSrc.startsWith("/") || cleanSrc.startsWith("data:"))) {
      setCurrentSrc(cleanSrc);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
=======
    let isCancelled = false;
>>>>>>> stage/pre-merge-working-tree
    const img = new window.Image();
    img.src = cleanSrc;

    img.onload = () => {
<<<<<<< HEAD
      if (!isMounted) return;
      setCurrentSrc(cleanSrc);
=======
      if (isCancelled) return;
      setCurrentSrc(realSrc);
>>>>>>> stage/pre-merge-working-tree
      setIsLoading(false);
    };

    img.onerror = () => {
<<<<<<< HEAD
      if (!isMounted) return;
=======
      if (isCancelled) return;
>>>>>>> stage/pre-merge-working-tree
      setCurrentSrc(fallbackSrc);
      setIsLoading(false);
    };

    return () => {
<<<<<<< HEAD
      isMounted = false;
      img.onload = null;
      img.onerror = null;
    };
  }, [cleanSrc, fallbackSrc, isCleanValid]);

  // Fallback handler for next/image rendering failures (e.g. unconfigured remote domains in SSR)
  const handleImageError = useCallback((e) => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    }
    if (typeof onError === "function") {
      onError(e);
    }
  }, [currentSrc, fallbackSrc, onError]);

  const isPlaceholder = currentSrc === fallbackSrc;

  // Safeguard layout props: Next.js throws an error if both `fill` and explicit `width`/`height` are present
  const imageProps = {
    src: currentSrc || fallbackSrc,
    alt: alt || "Image",
    placeholder: blurDataURL ? "blur" : undefined,
    blurDataURL: blurDataURL || undefined,
    loading: priority ? "eager" : loading,
    priority,
    onError: handleImageError,
    unoptimized,
    className: `${isPlaceholder ? "opacity-40 !object-contain" : ""} ${className}`.trim(),
    ...restProps,
  };

  if (!restProps.fill) {
    imageProps.width = width;
    imageProps.height = height;
  }

  return <Image alt={alt || "Image"} {...imageProps} />;
=======
      isCancelled = true;
    };
  }, [priority, realSrc, fallbackSrc]);

  const isPlaceholder = currentSrc === fallbackSrc;

  return (
    <Image
      src={currentSrc}
      alt={alt}
      {...(fill ? { fill: true } : { width, height })}
      placeholder={blurDataURL ? "blur" : undefined}
      blurDataURL={blurDataURL}
      loading={priority ? "eager" : loading}
      priority={priority}
      fetchPriority={priority ? "high" : undefined}
      className={`${isPlaceholder ? "opacity-40 !object-contain" : ""} ${className} `}
    />
  );
>>>>>>> stage/pre-merge-working-tree
}

