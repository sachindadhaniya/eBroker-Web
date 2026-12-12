"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ReactSVG } from "react-svg";
import { resolveMediaUrl } from "@/utils/apiBase";

const isSvgUrl = (url) =>
  typeof url === "string" && url.split("?")[0].split("#")[0].toLowerCase().endsWith(".svg");

const FallbackIcon = ({ className = "w-4 h-4", color = "var(--facilities-icon-color)" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export default function CardSvgIcon({
  src,
  alt = "icon",
  className = "w-4 h-4 flex items-center justify-center object-contain shrink-0",
  color = "var(--facilities-icon-color)",
  allElements = true,
}) {
  const [svgFailed, setSvgFailed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = resolveMediaUrl(src);

  useEffect(() => {
    setSvgFailed(false);
    setImgFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || imgFailed) {
    return (
      <span className={className} aria-label={alt}>
        <FallbackIcon className="w-full h-full" color={color} />
      </span>
    );
  }

  const isCrossOrigin = (() => {
    if (typeof window === "undefined") return false;
    try {
      return new URL(resolvedSrc, window.location.origin).origin !== window.location.origin;
    } catch {
      return false;
    }
  })();

  // If URL is non-SVG, cross-origin (avoids XMLHttpRequest CORS errors), or ReactSVG failed,
  // render via <img> which loads cross-origin SVGs/images without requiring CORS.
  if (!isSvgUrl(resolvedSrc) || isCrossOrigin || svgFailed) {
    return (
      <Image
        src={resolvedSrc}
        alt={alt}
        width={24}
        height={24}
        unoptimized
        className={className}
        loading="lazy"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <ReactSVG
      src={resolvedSrc}
      wrapper="span"
      beforeInjection={(svg) => {
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        svg.setAttribute("style", "height: 100%; width: 100%; max-width: 100%; max-height: 100%; display: block;");
        svg.style.color = color;
        const selector = allElements
          ? "path,text,tspan,circle,rect,line,polyline,polygon"
          : "path";
        svg.querySelectorAll(selector).forEach((el) => {
          const strokeAttr = el.getAttribute("stroke") || svg.getAttribute("stroke");
          const fillAttr = el.getAttribute("fill") || svg.getAttribute("fill");
          const hasStroke = Boolean(strokeAttr && strokeAttr !== "none");
          if (fillAttr === "none" && !hasStroke) {
            return;
          }
          if (fillAttr === "none" || (hasStroke && !fillAttr)) {
            el.style.stroke = color;
            el.style.fill = "none";
          } else {
            el.style.fill = color;
          }
        });
      }}
      onError={() => setSvgFailed(true)}
      fallback={() => (
        <Image
          src={resolvedSrc}
          alt={alt}
          width={24}
          height={24}
          unoptimized
          className={className}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      )}
      className={className}
      aria-label={alt}
    />
  );
}
