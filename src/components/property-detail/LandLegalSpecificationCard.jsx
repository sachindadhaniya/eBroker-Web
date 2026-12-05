"use client";

import React, { useState, useMemo } from "react";
import { useTranslation } from "../context/TranslationContext";
import HyperlocalLandJantriCalculator from "../calculator/HyperlocalLandJantriCalculator";

const UNIT_INFO = {
  SQYD_VAAR: {
    label: "Per Vaar (Sq.Yd)",
    short: "Vaar",
    sqftFactor: 9.0,
    hint: "1 Gujarat Vaar / Square Yard = 9 Sq.Ft",
    badge: "Gujarat Standard",
  },
  SQFT: {
    label: "Per Sq.Ft",
    short: "Sq.Ft",
    sqftFactor: 1.0,
    hint: "Standard Pan-India Unit",
    badge: "Base Unit",
  },
  VIGHA_GUJ: {
    label: "Per Vigha",
    short: "Vigha",
    sqftFactor: 17424.0,
    hint: "1 Gujarat Standard Vigha = 16 Gunthas = 17,424 Sq.Ft",
    badge: "16 Gunthas",
  },
  GUNTHA: {
    label: "Per Guntha",
    short: "Guntha",
    sqftFactor: 1089.0,
    hint: "1 Guntha = 121 Sq.Yd = 1,089 Sq.Ft",
    badge: "121 Sq.Yd",
  },
  ACRE: {
    label: "Per Acre",
    short: "Acre",
    sqftFactor: 43560.0,
    hint: "1 Standard Acre = 40 Gunthas = 43,560 Sq.Ft",
    badge: "40 Gunthas",
  },
};

export default function LandLegalSpecificationCard({
  legalData,
  totalPrice = 0,
  baseSqft = 0,
}) {
  const t = useTranslation();
  const [selectedUnit, setSelectedUnit] = useState("SQYD_VAAR");
  const [showCalculator, setShowCalculator] = useState(false);

  const records = legalData?.legal_records || null;

  const verification = legalData?.verification || {
    badge: {
      status: records?.is_title_clear_na ? "VERIFIED" : "PENDING",
      badge_text: records?.is_title_clear_na
        ? "Verified Title Clear NA"
        : "Verification Pending",
      color: records?.is_title_clear_na ? "success" : "warning",
      description: records?.is_title_clear_na
        ? "Title Clear NA indicated on listing; verify original 7/12 & 8-A records with local revenue authorities."
        : "Pending verification — confirm original 7/12, 8-A, and NA records before transaction.",
    },
  };

  // Compute rates for each unit dynamically based on totalPrice and baseSqft
  const priceStats = useMemo(() => {
    const price = Number(totalPrice) || 0;
    const sqft = Number(baseSqft) || ((records?.permissible_builtup_area_sqft || 0) / (records?.permissible_fsi || 1.8)) || 0;

    const stats = {};
    Object.keys(UNIT_INFO).forEach((key) => {
      const factor = UNIT_INFO[key].sqftFactor;
      const convertedArea = sqft / factor;
      const rate = convertedArea > 0 ? price / convertedArea : 0;
      stats[key] = {
        rate: Math.round(rate),
        area: Number(convertedArea.toFixed(2)),
      };
    });
    return { stats, sqft, price };
  }, [totalPrice, baseSqft, records]);

  if (!records) {
    return null;
  }

  const activeStat = priceStats.stats[selectedUnit] || { rate: 0, area: 0 };
  const activeUnitInfo = UNIT_INFO[selectedUnit];

  return (
    <div className="bg-card border border-border mb-7 flex flex-col rounded-2xl overflow-hidden shadow-card">
      {/* Header */}
      <div className="border-b border-border p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg md:text-xl font-bold text-foreground flex items-center gap-2">
              <svg
                className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              Land & Revenue Legal Specification Card
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Official Gujarat & Indian revenue records, land zoning & municipal planning indicators.
          </p>
        </div>

        {/* Verification Status Badge */}
        <div className="flex items-center">
          {verification?.badge?.status === "VERIFIED" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              <svg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {verification.badge.badge_text}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              <svg className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {verification?.badge?.badge_text || "Verification Pending"}
            </span>
          )}
        </div>
      </div>

      {/* Instant Unit Price Pill Toggle Bar */}
      <div className="p-5 border-b border-border bg-muted/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <span className="text-xs uppercase tracking-wider font-bold text-foreground">
              Instant Regional Unit Rate Switcher
            </span>
            <p className="text-xs text-muted-foreground">Toggle between Gujarat Vaar, Sq.Ft, Vigha, Guntha & Acre in real-time</p>
          </div>

          <div className="sm:text-end">
            <span className="text-xs text-muted-foreground">Effective Unit Rate</span>
            <div className="text-xl md:text-2xl font-black text-emerald-600 dark:text-emerald-400">
              ₹{activeStat.rate ? activeStat.rate.toLocaleString("en-IN") : "0"}{" "}
              <span className="text-sm font-normal text-muted-foreground">/ {activeUnitInfo.short}</span>
            </div>
          </div>
        </div>

        {/* 5-Unit Pill Toggle Buttons */}
        <div className="flex flex-wrap gap-2">
          {Object.keys(UNIT_INFO).map((key) => {
            const isSelected = selectedUnit === key;
            const item = UNIT_INFO[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedUnit(key)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isSelected
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm ring-2 ring-emerald-500/25"
                    : "bg-background text-foreground border-border hover:bg-accent"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded ${
                    isSelected ? "bg-emerald-700 text-white" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
          <span>ℹ️ {activeUnitInfo.hint}</span>
          <span className="font-semibold text-foreground">
            Plot Area: {activeStat.area.toLocaleString("en-IN")} {activeUnitInfo.short}
          </span>
        </div>
      </div>

      {/* Land & Revenue Specification Grid */}
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {/* Revenue Survey No */}
        <div className="p-3.5 rounded-xl border border-border bg-background">
          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Revenue Survey No</p>
          <p className="text-base font-bold text-foreground mt-0.5">{records.revenue_survey_no}</p>
          <span className="text-[11px] text-muted-foreground">Taluka Revenue Records</span>
        </div>

        {/* TP Scheme No */}
        <div className="p-3.5 rounded-xl border border-border bg-background">
          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Town Planning (TP) Scheme</p>
          <p className="text-base font-bold text-foreground mt-0.5">{records.tp_scheme_no}</p>
          <span className="text-[11px] text-muted-foreground">Approved Draft / Final Scheme</span>
        </div>

        {/* Final Plot (FP) No */}
        <div className="p-3.5 rounded-xl border border-border bg-background">
          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Final Plot (FP) No</p>
          <p className="text-base font-bold text-foreground mt-0.5">{records.final_plot_no}</p>
          <span className="text-[11px] text-muted-foreground">Allotted Municipal Boundary</span>
        </div>

        {/* NA Status */}
        <div className="p-3.5 rounded-xl border border-border bg-background">
          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">NA Status</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <p className="text-base font-bold text-foreground">{records.na_status}</p>
            {records.is_title_clear_na && (
              <svg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
              </svg>
            )}
          </div>
          <span className="text-[11px] text-muted-foreground">Non-Agricultural Order</span>
        </div>

        {/* Zoning Type */}
        <div className="p-3.5 rounded-xl border border-border bg-background">
          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Zoning Classification</p>
          <p className="text-base font-bold text-foreground mt-0.5">{records.zoning_type}</p>
          <span className="text-[11px] text-muted-foreground">Master Development Plan</span>
        </div>

        {/* Permissible FSI & Capacity */}
        <div className="p-3.5 rounded-xl border border-border bg-background">
          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Permissible FSI</p>
          <p className="text-base font-bold text-foreground mt-0.5">
            {records.permissible_fsi} FSI
          </p>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            Builtup Cap: {Number(records.permissible_builtup_area_sqft || 0).toLocaleString("en-IN")} Sq.Ft
          </span>
        </div>

        {/* 7/12 & 8-A Extract Records */}
        <div className="p-3.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 sm:col-span-2 md:col-span-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
              Gujarat AnyROR Revenue Records
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs text-foreground mt-1">
              <span><strong>7/12 Village Form Entry:</strong> {records.seven_twelve_entry_no}</span>
              <span><strong>8-A Khata No:</strong> {records.eight_a_khata_no}</span>
              {records.jantri_rate_sqft > 0 && (
                <span><strong>Govt Jantri Base:</strong> ₹{records.jantri_rate_sqft} / Sq.Ft</span>
              )}
            </div>
          </div>
          <span className="text-[11px] px-2.5 py-1 rounded-lg bg-card text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-medium">
            Collector NA Title Clear
          </span>
        </div>
      </div>

      {/* Hyperlocal Land & Jantri Calculator Action Bar */}
      <div className="px-5 pb-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-foreground block">
            Hyperlocal Jantri & Stamp Duty Calculator
          </span>
          <span className="text-[11px] text-muted-foreground">
            Calculate official state circle rate, Section 50C compliance & GIDC / NA conversion fees.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowCalculator((prev) => !prev)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            showCalculator
              ? "bg-muted text-foreground border border-border"
              : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-soft-sm"
          }`}
        >
          <span>{showCalculator ? "Hide Calculator ▲" : "🌾 Launch Land & Jantri Calculator ▼"}</span>
        </button>
      </div>

      {showCalculator && (
        <div className="px-5 pb-5 animate-fadeIn">
          <HyperlocalLandJantriCalculator
            initialArea={Number(baseSqft / 9).toFixed(1) || 500}
            initialUnit="SQYD_VAAR"
            initialPrice={totalPrice || 5000000}
            initialClassification={records.is_title_clear_na ? "NA_RESIDENTIAL" : "KHETI_AGRICULTURAL"}
          />
        </div>
      )}
    </div>
  );
}
