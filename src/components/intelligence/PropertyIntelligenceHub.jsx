import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Gavel,
  Landmark,
  MapPin,
  Percent,
  Printer,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import {
  getIntelligenceConfigApi,
  getIntelligenceSummaryApi,
  verifyReraRegistrationApi,
} from "@/api/apiRoutes";
import { useTranslation } from "@/components/context/TranslationContext";
import { formatCurrency as formatLocaleCurrency } from "@/utils/formatCurrency";

const formatINR = (amount) => {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return formatLocaleCurrency(0);
  return formatLocaleCurrency(num);
};

const calculateMonthlyEmi = (principal, annualRatePct, tenureYears) => {
  const p = Number(principal);
  const r = Number(annualRatePct) / 12 / 100;
  const n = Number(tenureYears) * 12;
  if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(n) || n <= 0) return 0;
  if (!Number.isFinite(r) || r <= 0) return p / n;
  const factor = Math.pow(1 + r, n);
  return (p * r * factor) / (factor - 1);
};

export default function PropertyIntelligenceHub() {
  const router = useRouter();
  const rawT = useTranslation();
  const t = useCallback(
    (label) => (typeof rawT === "function" ? rawT(label) : label),
    [rawT]
  );

  const [summary, setSummary] = useState(null);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cityFilter, setCityFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [localityFilter, setLocalityFilter] = useState("");
  const [propertyIdFilter, setPropertyIdFilter] = useState("");
  const [propertyTypeFilter, setPropertyTypeFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");

  const [bankSearch, setBankSearch] = useState("");
  const [minTenureFilter, setMinTenureFilter] = useState("");
  const [loanAmount, setLoanAmount] = useState(5000000);
  const [loanTenureYears, setLoanTenureYears] = useState(20);

  const [areaSqft, setAreaSqft] = useState(1200);
  const [buyerGender, setBuyerGender] = useState("female");
  const [copiedBrief, setCopiedBrief] = useState(false);

  const [reraState, setReraState] = useState("");
  const [reraNumber, setReraNumber] = useState("");
  const [reraLoading, setReraLoading] = useState(false);
  const [reraResult, setReraResult] = useState(null);
  const [reraError, setReraError] = useState(null);

  useEffect(() => {
    if (!router.isReady) return;
    const { city, state, locality, property_type, search, property_id, rera_number } = router.query;
    if (typeof city === "string") setCityFilter(city);
    if (typeof state === "string") setStateFilter(state);
    if (typeof locality === "string") setLocalityFilter(locality);
    if (typeof property_type === "string") setPropertyTypeFilter(property_type);
    if (typeof search === "string") setSearchFilter(search);
    if (typeof property_id === "string") setPropertyIdFilter(property_id);
    if (typeof rera_number === "string") setReraNumber(rera_number);
  }, [router.isReady, router.query]);

  const fetchHubData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, configRes] = await Promise.all([
        getIntelligenceSummaryApi({
          city: cityFilter || undefined,
          state: stateFilter || undefined,
          locality: localityFilter || undefined,
          property_id: propertyIdFilter || undefined,
          property_type: propertyTypeFilter || undefined,
          search: searchFilter.trim() || undefined,
        }),
        getIntelligenceConfigApi().catch(() => null),
      ]);

      if (summaryRes && !summaryRes.error && summaryRes.data) {
        setSummary(summaryRes.data);
      } else {
        setError(summaryRes?.message || "Unable to load Property Intelligence summary.");
      }

      if (configRes && !configRes.error && configRes.data) {
        setConfig(configRes.data);
      }
    } catch (err) {
      setError(err?.message || "Failed to connect to Property Intelligence service.");
    } finally {
      setLoading(false);
    }
  }, [cityFilter, stateFilter, localityFilter, propertyIdFilter, propertyTypeFilter, searchFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHubData();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchHubData]);

  const handleReraVerify = async (e) => {
    e.preventDefault();
    if (!reraNumber.trim()) return;
    setReraLoading(true);
    setReraError(null);
    setReraResult(null);
    try {
      const res = await verifyReraRegistrationApi({
        rera_number: reraNumber.trim(),
        state_code: reraState,
      });
      if (res && !res.error && res.data) {
        setReraResult(res.data);
      } else {
        setReraError(res?.message || "No RERA record found for this registration number.");
      }
    } catch (err) {
      setReraError(err?.message || "Failed to query RERA verification service.");
    } finally {
      setReraLoading(false);
    }
  };

  const bankRates = useMemo(() => {
    const list = Array.isArray(summary?.bank_rates) ? summary.bank_rates : [];
    return list.filter((bank) => {
      const matchesSearch =
        !bankSearch.trim() ||
        String(bank.bank_name || "")
          .toLowerCase()
          .includes(bankSearch.trim().toLowerCase()) ||
        String(bank.bank_code || "")
          .toLowerCase()
          .includes(bankSearch.trim().toLowerCase());
      const matchesTenure =
        !minTenureFilter || Number(bank.max_tenure_years || 0) >= Number(minTenureFilter);
      return matchesSearch && matchesTenure;
    });
  }, [summary, bankSearch, minTenureFilter]);

  const jantriBenchmarks = useMemo(
    () => (Array.isArray(summary?.jantri_benchmarks) ? summary.jantri_benchmarks : []),
    [summary]
  );

  const localityInsights = useMemo(
    () => (Array.isArray(summary?.locality_insights) ? summary.locality_insights : []),
    [summary]
  );

  const reviewAggregates = summary?.review_aggregates || {
    total_approved_reviews: 0,
    verified_buyer_reviews: 0,
    average_rating: 0,
    recent_reviews: [],
  };

  const diligenceCounts = summary?.diligence_counts || {
    verified_rera_projects: 0,
    active_bank_auctions: 0,
    active_home_service_providers: 0,
  };

  const meta = summary?.meta || { cities: [], states: [], property_types: [] };
  const govApis = config?.gov_apis || {};
  const reraStates = useMemo(() => {
    if (Array.isArray(summary?.rera_states) && summary.rera_states.length > 0) {
      return summary.rera_states;
    }
    if (Array.isArray(config?.rera_states) && config.rera_states.length > 0) {
      return config.rera_states;
    }
    return [];
  }, [summary, config]);

  useEffect(() => {
    if (!reraState && reraStates.length > 0) {
      setReraState(reraStates[0].code);
    }
  }, [reraState, reraStates]);

  return (
    <div className="space-y-8 my-6">
      {/* Crisp White Command Header */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 md:p-8 text-slate-900 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              {t("Live Property Intelligence & Diligence Hub")}
            </span>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">
              {t("Rates, Jantri Benchmarks & Legal Diligence")}
            </h1>
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
              Compare live home loan rates, estimate state Jantri/Circle rate stamp duty,
              verify RERA registrations, and inspect verified locality insights powered by
              real-time platform data.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 block">
                RBI Repo Rate
              </span>
              <span className="text-xl font-black text-emerald-600">
                {summary?.rbi_repo_rate ?? config?.rbi_repo_rate ?? "—"}%
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const text = `Property Intelligence Brief | RBI Repo: ${summary?.rbi_repo_rate ?? "—"}% | Banks: ${bankRates.length} | Jantri Benchmarks: ${jantriBenchmarks.length} (${areaSqft} sq.ft)`;
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    navigator.clipboard.writeText(text).then(() => {
                      setCopiedBrief(true);
                      setTimeout(() => setCopiedBrief(false), 2000);
                    });
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200 transition-colors"
              >
                {copiedBrief ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedBrief ? "Copied" : "Copy Brief"}
              </button>
              <button
                type="button"
                onClick={() => typeof window !== "undefined" && window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={fetchHubData}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh Live Data
              </button>
            </div>
          </div>
        </div>

        {/* Live Diligence Counters & Gov API Status */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] text-slate-500 block">Verified RERA Projects</span>
            <span className="text-lg font-extrabold text-slate-900">
              {diligenceCounts.verified_rera_projects ?? 0}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] text-slate-500 block">Active Bank Auctions</span>
            <span className="text-lg font-extrabold text-amber-600">
              {diligenceCounts.active_bank_auctions ?? 0}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] text-slate-500 block">Service Providers</span>
            <span className="text-lg font-extrabold text-emerald-600">
              {diligenceCounts.active_home_service_providers ?? 0}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] text-slate-500 block">Verified Buyer Reviews</span>
            <span className="text-lg font-extrabold text-indigo-600">
              {reviewAggregates.verified_buyer_reviews ?? 0}
            </span>
          </div>
        </div>

        {Object.keys(govApis).length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-slate-500 font-semibold mr-1">Gov Integrations:</span>
            {Object.entries(govApis).map(([key, enabled]) => (
              <span
                key={key}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border font-semibold ${
                  enabled
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-500 border-slate-200"
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                {key.replace(/_/g, " ").toUpperCase()}
              </span>
            ))}
          </div>
        )}
      </section>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchHubData}
            className="px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. Live Bank Home Loan Rates Comparator & EMI Calculator */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t("Live Bank Home Loan Rates & EMI Comparator")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("Filter active lenders and calculate monthly EMI from live database rates.")}
              </p>
            </div>
          </div>
        </div>

        {/* Loan Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Search Bank / Code</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bankSearch}
                onChange={(e) => setBankSearch(e.target.value)}
                placeholder="e.g. SBI, HDFC..."
                className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Min Max-Tenure</label>
            <select
              value={minTenureFilter}
              onChange={(e) => setMinTenureFilter(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="">Any Tenure</option>
              <option value="15">15+ Years</option>
              <option value="20">20+ Years</option>
              <option value="25">25+ Years</option>
              <option value="30">30 Years</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Loan Amount (INR)</label>
            <input
              type="number"
              min={100000}
              step={100000}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value) || 0)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">EMI Tenure (Years)</label>
            <input
              type="number"
              min={1}
              max={30}
              value={loanTenureYears}
              onChange={(e) => setLoanTenureYears(Number(e.target.value) || 1)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {loading && !summary ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 rounded-xl bg-slate-50 border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : bankRates.length === 0 ? (
          <div className="text-center py-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
            No bank interest rates match your filter or none are configured yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bankRates.map((bank) => {
              const emi = calculateMonthlyEmi(
                loanAmount,
                bank.min_interest_rate,
                Math.min(loanTenureYears, Number(bank.max_tenure_years || 30))
              );
              return (
                <div
                  key={bank.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{bank.bank_name}</h3>
                        <span className="text-[11px] font-mono text-indigo-600">
                          {bank.bank_code}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                        {bank.min_interest_rate}%
                        {bank.max_interest_rate ? ` - ${bank.max_interest_rate}%` : ""}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700 pt-1">
                      <div>
                        <span className="text-slate-500 block">Max Tenure</span>
                        <span className="font-semibold">{bank.max_tenure_years} Years</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Max Funding</span>
                        <span className="font-semibold">
                          {bank.max_funding_percentage}%
                        </span>
                      </div>
                    </div>

                    {bank.processing_fee_text && (
                      <p className="text-[11px] text-slate-500">
                        Processing Fee: <span className="text-slate-800">{bank.processing_fee_text}</span>
                      </p>
                    )}

                    {Array.isArray(bank.special_features) &&
                      bank.special_features.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {bank.special_features.slice(0, 3).map((feat, idx) => (
                            <span
                              key={`${bank.id}-f-${idx}`}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700"
                            >
                              {feat}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">Est. Monthly EMI</span>
                    <span className="text-sm font-extrabold text-amber-700">
                      {formatINR(emi)}/mo
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Jantri / Circle Rate & Stamp Duty Estimator */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t("Jantri / Circle Rate & Stamp Duty Estimator")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("Search live government Jantri/ASR benchmarks and estimate stamp duty & registration costs.")}
              </p>
            </div>
          </div>
        </div>

        {/* Benchmark Filters & Area Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
          <div className="lg:col-span-2">
            <label className="block text-slate-600 font-semibold mb-1">Search Locality / City</label>
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="e.g. SG Highway, Bandra..."
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">City</label>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="">All Cities</option>
              {(meta.cities || []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Property Type</label>
            <select
              value={propertyTypeFilter}
              onChange={(e) => setPropertyTypeFilter(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="">All Types</option>
              {(meta.property_types || []).map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Area (Sq.ft.)</label>
            <input
              type="number"
              min={100}
              value={areaSqft}
              onChange={(e) => setAreaSqft(Number(e.target.value) || 0)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Buyer Category</label>
            <select
              value={buyerGender}
              onChange={(e) => setBuyerGender(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="female">Female Buyer</option>
              <option value="male">Male Buyer</option>
            </select>
          </div>
          <div className="col-span-full flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
            <span className="text-slate-500 font-semibold">Quick Area Presets:</span>
            {[1000, 1500, 2500].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAreaSqft(preset)}
                className={`px-3 py-1 rounded-lg border font-semibold transition-colors ${
                  areaSqft === preset
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {preset.toLocaleString("en-IN")} sq.ft
              </button>
            ))}
          </div>
        </div>

        {(meta.states || []).length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">State Filter:</span>
            <button
              type="button"
              onClick={() => setStateFilter("")}
              className={`px-3 py-1 rounded-lg border ${
                !stateFilter
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              All States
            </button>
            {meta.states.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStateFilter(st)}
                className={`px-3 py-1 rounded-lg border ${
                  stateFilter === st
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}

        {jantriBenchmarks.length === 0 ? (
          <div className="text-center py-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
            No Jantri / Circle rate benchmarks available for the selected criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 pr-4">Locality &amp; City</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Govt Jantri / sq.ft</th>
                  <th className="py-3 px-3">Market Avg / sq.ft</th>
                  <th className="py-3 px-3">Stamp Duty &amp; Reg.</th>
                  <th className="py-3 pl-3 text-right">Est. Govt Value + Duty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jantriBenchmarks.map((row) => {
                  const stampPct =
                    buyerGender === "female"
                      ? Number(row.stamp_duty_female_pct ?? row.applicable_stamp_duty_pct ?? 0)
                      : Number(row.stamp_duty_male_pct ?? row.applicable_stamp_duty_pct ?? 0);
                  const regPct = Number(row.registration_fee_pct ?? 0);
                  const govtVal = Number(row.govt_jantri_rate_sqft || 0) * areaSqft;
                  const estDuty = (govtVal * (stampPct + regPct)) / 100;

                  return (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4">
                        <div className="font-bold text-slate-900">{row.locality}</div>
                        <div className="text-[11px] text-slate-500">
                          {row.city}, {row.state} ({row.state_nomenclature || "Circle Rate"})
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-700">{row.property_type}</td>
                      <td className="py-3 px-3 font-semibold text-emerald-700">
                        {formatINR(row.govt_jantri_rate_sqft)}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        {formatINR(row.avg_market_rate_sqft)}
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {stampPct}% + {regPct}%
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="font-bold text-slate-900">{formatINR(govtVal)}</div>
                        <div className="text-[11px] text-amber-700 font-semibold">
                          Duty: {formatINR(estDuty)}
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

      {/* 3. Legal & RERA Diligence Center */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Legal &amp; RERA Diligence Center
              </h2>
              <p className="text-xs text-slate-500">
                Verify RERA registration numbers inline or launch dedicated legal &amp; auction
                tools.
              </p>
            </div>
          </div>

          <form onSubmit={handleReraVerify} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
            <select
              value={reraState}
              onChange={(e) => setReraState(e.target.value)}
              className="sm:col-span-4 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-500"
              required
            >
              {reraStates.length === 0 ? (
                <option value="">{t("No RERA states configured")}</option>
              ) : (
                reraStates.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.label}
                  </option>
                ))
              )}
            </select>
            <input
              type="text"
              value={reraNumber}
              onChange={(e) => setReraNumber(e.target.value)}
              placeholder="Enter RERA Reg. No. (e.g. PR/GJ/...)"
              className="sm:col-span-5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-500"
              required
            />
            <button
              type="submit"
              disabled={reraLoading}
              className="sm:col-span-3 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-50"
            >
              {reraLoading ? "Checking..." : "Verify RERA"}
            </button>
          </form>

          {reraError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {reraError}
            </div>
          )}

          {reraResult && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1.5">
              <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {reraResult.project_name || reraResult.rera_number || "RERA Record Found"}
              </div>
              {reraResult.promoter_name && (
                <div className="text-slate-700">Promoter: {reraResult.promoter_name}</div>
              )}
              {reraResult.status && (
                <div className="text-slate-700">Status: {reraResult.status}</div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Link
              href="/rera-verify"
              className="p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-xs transition-colors"
            >
              <span className="flex items-center gap-2 font-semibold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Full RERA Registry Lookup
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href="/bank-auctions"
              className="p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-xs transition-colors"
            >
              <span className="flex items-center gap-2 font-semibold text-slate-900">
                <Gavel className="w-4 h-4 text-amber-600" />
                SARFAESI Bank Auctions Hub
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href="/rent-agreement"
              className="p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-xs transition-colors"
            >
              <span className="flex items-center gap-2 font-semibold text-slate-900">
                <FileText className="w-4 h-4 text-indigo-600" />
                Digital Rent Agreement
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href="/home-services"
              className="p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-xs transition-colors"
            >
              <span className="flex items-center gap-2 font-semibold text-slate-900">
                <Wrench className="w-4 h-4 text-sky-600" />
                Land Title &amp; Home Services
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>

        {/* Section 194-IA TDS Guidance */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Section 194-IA TDS &amp; Legal Guidance
              </h2>
              <p className="text-[11px] text-slate-500">
                Mandatory buyer compliance for high-value property transfers
              </p>
            </div>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed pt-1">
            <li className="flex items-start gap-2">
              <Scale className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900">1% TDS Deduction:</strong> Applicable on immovable property purchases
                (excluding agricultural land) where consideration or stamp duty value is{" "}
                <strong className="text-slate-900">₹50 Lakh or more</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FileText className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900">Form 26QB &amp; Form 16B:</strong> Buyer must deposit TDS via Challan
                26QB within 30 days from the end of the month of deduction and issue Form 16B to
                the seller.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Building2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900">7/12 &amp; Encumbrance Diligence:</strong> Always verify 30-year title
                chain, RERA registration validity, and society NOC before releasing token
                amounts.
              </span>
            </li>
          </ul>
          <div className="pt-2 flex flex-wrap gap-4">
            <Link
              href="/tax-tds"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Open 1% TDS &amp; FSI Calculator
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/land-legal"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Open Land &amp; 7/12 Diligence
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Verified Locality & Review Insights */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Verified Locality &amp; Review Insights
              </h2>
              <p className="text-xs text-slate-500">
                City-level benchmark averages and verified buyer review aggregates.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="font-bold text-slate-900">
                {Number(reviewAggregates.average_rating || 0).toFixed(1)}
              </span>
              <span className="text-slate-500">
                ({reviewAggregates.total_approved_reviews || 0} reviews)
              </span>
            </div>
          </div>
        </div>

        {localityInsights.length === 0 ? (
          <div className="text-center py-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
            No locality intelligence aggregates available yet.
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
                    {loc.benchmarks_count} zones
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Avg Govt Rate</span>
                    <span className="font-bold text-emerald-700">
                      {formatINR(loc.avg_govt_rate_sqft)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Avg Market</span>
                    <span className="font-bold text-slate-900">
                      {formatINR(loc.avg_market_rate_sqft)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Avg Duty</span>
                    <span className="font-bold text-amber-700">
                      {Number(loc.avg_stamp_duty_pct || 0).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {Array.isArray(reviewAggregates.recent_reviews) &&
          reviewAggregates.recent_reviews.length > 0 && (
            <div className="pt-2 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Recent Verified Reviews
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {reviewAggregates.recent_reviews.map((rev, idx) => (
                  <div
                    key={rev.id || idx}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {rev.reviewer_name || rev.user_name || "Verified Buyer"}
                      </span>
                      <span className="text-amber-600 font-semibold">
                        ★ {Number(rev.rating || 0).toFixed(1)}
                      </span>
                    </div>
                    {rev.comment && <p className="text-slate-600">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
      </section>
    </div>
  );
}
