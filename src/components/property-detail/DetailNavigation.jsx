"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "../context/TranslationContext";

const SECTIONS = [
  { id: "detail-overview",  label: "overview"  },
  { id: "detail-amenities", label: "amenities" },
  { id: "detail-plans",     label: "floorPlans" },
  { id: "detail-location",  label: "location"  },
];

export default function DetailNavigation({ data, isProject = false }) {
  const t = useTranslation();
  const navRef = useRef(null);
  const [active, setActive] = useState("detail-overview");

  const sections = useMemo(() => SECTIONS.filter(({ id }) => {
    if (id === "detail-plans") return isProject && (data?.plans?.length || data?.floor_plans?.length);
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
    <nav ref={navRef} className="sticky top-16 z-30 mb-6 -mx-3 [html[data-detail-ai-compact]_&]:me-20 flex overflow-x-auto bg-background/95 px-3 py-0 backdrop-blur-sm border-b border-border no-scrollbar">
      {sections.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => scrollTo(id)}
          className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap ${
            active === id
              ? "border-[#064cf4] text-[#064cf4]"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {t(label) || label}
        </button>
      ))}
    </nav>
  );
}
