"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "../context/TranslationContext";

const SECTIONS = [
  { id: "detail-overview",   label: "overview",   fallback: "Overview" },
  { id: "detail-amenities",  label: "amenities",  fallback: "Amenities" },
  { id: "detail-tour",       label: "virtualTour", fallback: "Tour" },
  { id: "detail-plans",      label: "floorPlans", fallback: "Floor Plans" },
  { id: "detail-inventory",  label: "inventory",  fallback: "Units" },
  { id: "detail-financials", label: "financials", fallback: "EMI & ROI" },
  { id: "detail-location",   label: "location",   fallback: "Location" },
  { id: "detail-reviews",    label: "reviews",    fallback: "Reviews" },
];

export default function DetailNavigation({ data, isProject = false }) {
  const t = useTranslation();
  const navRef = useRef(null);
  const [active, setActive] = useState("detail-overview");

  const sections = useMemo(() => SECTIONS.filter(({ id }) => {
    if (id === "detail-plans") return isProject && (data?.plans?.length || data?.floor_plans?.length);
    if (id === "detail-inventory") return isProject;
    if (id === "detail-tour") return Boolean(data?.video_link || data?.three_d_image || !isProject);
    if (id === "detail-financials") return true;
    if (id === "detail-reviews") return !isProject;
    if (id === "detail-location") return data?.latitude && data?.longitude;
    if (id === "detail-amenities") return data?.parameters?.length || data?.assign_facilities?.length;
    return data?.description || data?.translated_description;
  }), [data, isProject]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [sections]);

  // Reserve the launcher's resting area only while the tabs cross it.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof IntersectionObserver === "undefined") return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const root = document.documentElement;
    const clear = () => root.removeAttribute("data-detail-ai-compact");
    let observer;
    const observe = () => {
      observer?.disconnect();
      observer = undefined;
      clear();
      if (!mobile.matches) return;
      // Bottom 80px covers the 44px trigger, 24px inset and focus ring.
      const inset = Math.max(0, window.innerHeight - 80);
      observer = new IntersectionObserver(([entry], source) => {
        if (source !== observer) return;
        root.toggleAttribute("data-detail-ai-compact", entry.isIntersecting);
      }, { rootMargin: `-${inset}px 0px 0px 0px` });
      observer.observe(nav);
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer?.disconnect();
      observer = undefined;
      window.removeEventListener("resize", observe);
      clear();
    };
  }, [sections.length]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActive(id);
    }
  };

  if (!sections.length) return null;
  return (
    <nav ref={navRef} className="sticky top-16 z-30 mb-6 flex overflow-x-auto rounded-xl border border-border bg-card/95 px-2 py-0 shadow-sm backdrop-blur-md no-scrollbar [html[data-detail-ai-compact]_&]:me-20">
      {sections.map(({ id, label, fallback }) => (
        <button
          key={id}
          type="button"
          onClick={() => scrollTo(id)}
          className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold capitalize transition-colors whitespace-nowrap ${
            active === id
              ? "border-brand text-brand dark:text-blue-400"
              : "border-transparent text-muted-foreground hover:text-brand"
          }`}
        >
          {t(label) || fallback || label}
        </button>
      ))}
    </nav>
  );
}
