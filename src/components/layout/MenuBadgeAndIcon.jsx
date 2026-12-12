import React from "react";
import { resolveMediaUrl } from "@/utils/apiBase";
import { getBadgeColorClasses, sanitizeSvgIcon } from "@/utils/headerMenuUtils";

const TABLER_ICON_FALLBACKS = {
  "ti-home": "🏠",
  "ti-building": "🏢",
  "ti-building-skyscraper": "🏙️",
  "ti-building-estate": "🏘️",
  "ti-star": "⭐",
  "ti-sparkles": "✨",
  "ti-calculator": "🧮",
  "ti-shield-check": "🛡️",
  "ti-map-pin": "📍",
  "ti-file-text": "📝",
  "ti-users": "👥",
  "ti-user": "👤",
  "ti-news": "📰",
  "ti-info-circle": "ℹ️",
  "ti-phone": "📞",
  "ti-lock": "🔒",
  "ti-crown": "💎",
  "ti-flame": "🔥",
  "ti-heart": "❤️",
  "ti-compass": "🧭",
  "ti-briefcase": "💼",
  "ti-help": "❓",
  "ti-key": "🔑",
  "ti-cash": "💵",
  "ti-percentage": "📊",
  "ti-scale": "⚖️",
  "ti-gavel": "🔨",
  "ti-world": "🌐",
  "ti-rocket": "🚀",
  "ti-settings": "⚙️",
  "ti-search": "🔍",
  "ti-list": "📋",
  "ti-layout-grid": "▦",
  "ti-chart-bar": "📈",
  "ti-certificate": "📜",
};

export function MenuIcon({ icon, fallback = null, className = "" }) {
  if (!icon) return fallback;
  if (typeof icon !== "string") return icon;

  const val = icon.trim();
  if (!val) return fallback;

  if (/^(https?:\/\/|\/)/i.test(val)) {
    const resolvedSrc = resolveMediaUrl(val) || val;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolvedSrc}
        alt=""
        loading="lazy"
        className={`w-4 h-4 object-contain shrink-0 ${className}`}
      />
    );
  }

  // Inline SVG icon (sanitized client-side as defense-in-depth)
  if (/^<svg[\s>]/i.test(val)) {
    const cleanSvg = sanitizeSvgIcon(val);
    if (!cleanSvg) return fallback;
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 shrink-0 [&>svg]:w-full [&>svg]:h-full ${className}`}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: cleanSvg }}
      />
    );
  }

  // Tabler class names (e.g. "ti-home" or "ti ti-home") from Admin icon picker
  if (val.startsWith("ti-") || val.startsWith("ti ")) {
    const token = val.split(/\s+/).find((part) => part.startsWith("ti-")) || val;
    const mapped = TABLER_ICON_FALLBACKS[token];
    if (mapped) {
      return <span className={`leading-none shrink-0 ${className}`}>{mapped}</span>;
    }
    return fallback;
  }

  return <span className={`leading-none shrink-0 ${className}`}>{val}</span>;
}

export function MenuBadge({ badge, badgeColor, className = "" }) {
  if (!badge) return null;
  return (
    <span
      className={`text-[10px] font-bold px-1.5 py-0.5 rounded border leading-none shrink-0 ${getBadgeColorClasses(
        badgeColor
      )} ${className}`}
    >
      {badge}
    </span>
  );
}
