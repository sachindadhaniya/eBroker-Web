"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ReactSVG } from "react-svg";
import { resolveMediaUrl } from "@/utils/apiBase";
import {
  BedDouble, Bath, ChefHat, Maximize2, Car, Sofa, Building2,
  Layers, Home, TreePine, Zap, Droplets, Wind, Wifi,
  Shield, Star, CheckCircle2
} from "lucide-react";

const PARAMETER_ICON_MAP = {
  bedroom: BedDouble, bed: BedDouble, bhk: BedDouble,
  bathroom: Bath, bath: Bath, washroom: Bath, toilet: Bath,
  kitchen: ChefHat,
  area: Maximize2, sqft: Maximize2, "sq ft": Maximize2, carpet: Maximize2, builtup: Maximize2,
  parking: Car, garage: Car,
  balcony: Sofa, hall: Sofa, living: Sofa,
  floor: Layers, floors: Layers, storey: Layers,
  flat: Home, apartment: Home, house: Home, villa: Home,
  garden: TreePine,
  electricity: Zap, power: Zap,
  water: Droplets,
  air: Wind, ac: Wind,
  wifi: Wifi, internet: Wifi,
  security: Shield, cctv: Shield,
  amenity: Star,
  building: Building2,
};

const isSvgUrl = (url) =>
  typeof url === "string" && url.split("?")[0].split("#")[0].toLowerCase().endsWith(".svg");

const FallbackIcon = ({ alt = "", className = "w-4 h-4", color = "var(--facilities-icon-color)" }) => {
  const key = (alt || "").toLowerCase();
  const matched = Object.entries(PARAMETER_ICON_MAP).find(([k]) => key.includes(k));
  const Icon = matched ? matched[1] : CheckCircle2;
  return <Icon className={className} style={{ color, flexShrink: 0 }} aria-hidden="true" />;
};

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
        <FallbackIcon alt={alt} className="w-full h-full" color={color} />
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
