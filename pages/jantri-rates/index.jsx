import React, { useCallback, useEffect, useMemo, useState } from "react";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import { useTranslation } from "@/components/context/TranslationContext";
import { getIntelligenceSummaryApi } from "@/api/apiRoutes";
import {
  AlertCircle,
  Calculator,
  Check,
  Copy,
  Landmark,
  MapPin,
  Printer,
  RefreshCw,
} from "lucide-react";

const formatINR = (amount) => {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
};

export default function JantriRatesPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [city, setCity] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [search, setSearch] = useState("");
  const [areaSqft, setAreaSqft] = useState(1200);
  const [buyerGender, setBuyerGender] = useState("female");
  const [copiedBrief, setCopiedBrief] = useState(false);

  const fetchRates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getIntelligenceSummaryApi({
        city: city || undefined,
        state: stateFilter || undefined,
        property_type: propertyType || undefined,
        search: search.trim() || undefined,
      });
      if (res && !res.error && res.data) {
        setSummary(res.data);
      } else {
        setError(res?.message || t("Unable to load Jantri & circle rate benchmarks."));
      }
    } catch (err) {
      setError(err?.message || t("Failed to connect to intelligence service."));
    } finally {
      setLoading(false);
    }
  }, [city, stateFilter, propertyType, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRates();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchRates]);

  const benchmarks = useMemo(
    () => (Array.isArray(summary?.jantri_benchmarks) ? summary.jantri_benchmarks : []),
    [summary]
  );
  const localityInsights = useMemo(
    () => (Array.isArray(summary?.locality_insights) ? summary.locality_insights : []),
    [summary]
  );
  const meta = summary?.meta || { cities: [], states: [], property_types: [] };

  return (
    <Layout>
      <MetaData
        title="Jantri / Circle Rate & Locality Intelligence | Square29"
        description="Search live government Jantri and circle rate benchmarks by city, state, and property type, compare market spread, and estimate stamp duty & registration costs."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb
          items={[{ label: t("Jantri & Circle Rates"), href: "/jantri-rates" }]}
        />
      </div>

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Crisp White Header + KPI Strip */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                <Landmark className="w-3.5 h-3.5" />
                {t("Government ASR & Jantri Benchmarks")}
              </span>
              <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">
                {t("Jantri / Circle Rate & Locality Intelligence")}
              </h1>
              <p className="text-xs md:text-sm text-slate-600">
                {t(
                  "Compare official Jantri/Circle rates against average market prices and estimate Male/Female stamp duty & registration fees."
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const lines = benchmarks.slice(0, 5).map((row) => {
                    const govtVal = Number(row.govt_jantri_rate_sqft || 0) * areaSqft;
                    return `${row.locality}, ${row.city}: Govt ${formatINR(row.govt_jantri_rate_sqft)}/sqft | Market ${formatINR(row.avg_market_rate_sqft)}/sqft | Est. Govt Val (${areaSqft} sqft): ${formatINR(govtVal)}`;
                  });
                  const text = lines.length > 0 ? lines.join("\n") : `Jantri Valuation Brief (${areaSqft} sq.ft)`;
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    navigator.clipboard.writeText(text).then(() => {
                      setCopiedBrief(true);
                      setTimeout(() => setCopiedBrief(false), 2000);
                    });
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200"
              >
                {copiedBrief ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedBrief ? t("Copied") : t("Copy Brief")}
              </button>
              <button
                type="button"
                onClick={() => typeof window !== "undefined" && window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200"
              >
                <Printer className="w-3.5 h-3.5" />
                {t("Print")}
              </button>
              <button
                type="button"
                onClick={fetchRates}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                {t("Refresh")}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Benchmarks")}</span>
              <span className="text-xl font-black text-slate-900">{benchmarks.length}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Cities Covered")}</span>
              <span className="text-xl font-black text-indigo-600">{meta.cities?.length || 0}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("States Covered")}</span>
              <span className="text-xl font-black text-emerald-600">{meta.states?.length || 0}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Calc Area")}</span>
              <span className="text-xl font-black text-amber-600">{areaSqft} sq.ft</span>
            </div>
          </div>
        </div>

        {/* Filter & Estimator Controls */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 space-y-3 text-xs shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-slate-600 font-semibold mb-1">
              {t("Search Locality / City")}
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("e.g. SG Highway, Bandra...")}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">{t("State")}</label>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="">{t("All States")}</option>
              {(meta.states || []).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">{t("City")}</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="">{t("All Cities")}</option>
              {(meta.cities || []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">
              {t("Property Type")}
            </label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="">{t("All Types")}</option>
              {(meta.property_types || []).map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {t("Area (Sq.ft)")}
              </label>
              <input
                type="number"
                min={100}
                value={areaSqft}
                onChange={(e) => setAreaSqft(Number(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">{t("Buyer")}</label>
              <select
                value={buyerGender}
                onChange={(e) => setBuyerGender(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
              >
                <option value="female">{t("Female")}</option>
                <option value="male">{t("Male")}</option>
              </select>
            </div>
          </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-slate-500 font-semibold">{t("Quick Area Presets")}:</span>
            {[1000, 1500, 2500].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAreaSqft(preset)}
                className={`px-3 py-1 rounded-lg border font-semibold transition-colors ${
                  areaSqft === preset
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {preset.toLocaleString("en-IN")} sq.ft
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Benchmarks Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {t("Jantri vs Market Spread & Stamp Duty Estimator")}
            </h2>
          </div>

          {loading ? (
            <div className="h-48 rounded-xl bg-slate-100 animate-pulse" />
          ) : benchmarks.length === 0 ? (
            <div className="text-center py-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
              {t("No Jantri / Circle rate benchmarks found for the selected filters.")}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4">{t("Locality & City")}</th>
                    <th className="py-3 px-3">{t("Type")}</th>
                    <th className="py-3 px-3">{t("Govt Jantri / sq.ft")}</th>
                    <th className="py-3 px-3">{t("Market Avg / sq.ft")}</th>
                    <th className="py-3 px-3">{t("Market Spread")}</th>
                    <th className="py-3 px-3">{t("Stamp + Reg.")}</th>
                    <th className="py-3 pl-3 text-right">{t("Est. Govt Value & Duty")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {benchmarks.map((row) => {
                    const jantri = Number(row.govt_jantri_rate_sqft || 0);
                    const market = Number(row.avg_market_rate_sqft || 0);
                    const spreadPct =
                      jantri > 0 && market > jantri
                        ? Math.round(((market - jantri) / jantri) * 100)
                        : 0;
                    const stampPct =
                      buyerGender === "female"
                        ? Number(row.stamp_duty_female_pct ?? row.applicable_stamp_duty_pct ?? 0)
                        : Number(row.stamp_duty_male_pct ?? row.applicable_stamp_duty_pct ?? 0);
                    const regPct = Number(row.registration_fee_pct ?? 0);
                    const govtVal = jantri * areaSqft;
                    const estDuty = (govtVal * (stampPct + regPct)) / 100;

                    return (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-4">
                          <div className="font-bold text-slate-900">{row.locality}</div>
                          <div className="text-[11px] text-slate-500">
                            {row.city}, {row.state} ({row.state_nomenclature || t("Circle Rate")})
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-700">{row.property_type}</td>
                        <td className="py-3 px-3 font-semibold text-emerald-700">
                          {formatINR(jantri)}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800">
                          {formatINR(market)}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                            +{spreadPct}%
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-700">
                          {stampPct}% + {regPct}%
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <div className="font-bold text-slate-900">{formatINR(govtVal)}</div>
                          <div className="text-[11px] text-amber-700 font-semibold">
                            {t("Duty")}: {formatINR(estDuty)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Locality Averages */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-bold text-slate-900">{t("Locality Averages")}</h2>
          </div>

          {localityInsights.length === 0 ? (
            <div className="text-center py-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
              {t("No locality averages available yet.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {localityInsights.map((loc) => (
                <div
                  key={loc.city}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{loc.city}</h3>
                    <span className="text-[11px] text-indigo-700 font-semibold">
                      {loc.benchmarks_count} {t("zones")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div>
                      <span className="text-[10px] text-slate-500 block">{t("Avg Govt")}</span>
                      <span className="font-bold text-emerald-700">
                        {formatINR(loc.avg_govt_rate_sqft)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">{t("Avg Market")}</span>
                      <span className="font-bold text-slate-900">
                        {formatINR(loc.avg_market_rate_sqft)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">{t("Avg Duty")}</span>
                      <span className="font-bold text-amber-700">
                        {Number(loc.avg_stamp_duty_pct || 0).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
