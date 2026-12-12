"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calculator,
  FileText,
  Gavel,
  Landmark,
  MapPin,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import api from "@/api/axiosMiddleware";
import {
  getHomeServicesProvidersApi,
  getIntelligenceSummaryApi,
} from "@/api/apiRoutes";
import { useTranslation } from "@/components/context/TranslationContext";

const formatINR = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
};

const buildQueryString = (params) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      qs.set(key, String(val).trim());
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
};

export default function ContextualIntelligenceMarketplaceSection({
  entityType = "property",
  entityId = null,
  title = "",
  city = "",
  state = "",
  locality = "",
  category = "",
  reraNumber = "",
}) {
  const rawT = useTranslation();
  const t = useCallback(
    (label) => (typeof rawT === "function" ? rawT(label) : label),
    [rawT]
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [providers, setProviders] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [deedsCount, setDeedsCount] = useState(0);
  const [reraDetails, setReraDetails] = useState(null);

  const cleanCity = useMemo(() => String(city || "").trim(), [city]);
  const cleanState = useMemo(() => String(state || "").trim(), [state]);
  const cleanLocality = useMemo(() => String(locality || "").trim(), [locality]);
  const cleanCategory = useMemo(() => String(category || "").trim(), [category]);

  const fetchContextualData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const summaryParams = {
        city: cleanCity || undefined,
        state: cleanState || undefined,
        locality: cleanLocality || undefined,
        property_type: cleanCategory || undefined,
        property_id: entityType === "property" && entityId ? entityId : undefined,
      };

      const requests = [
        getIntelligenceSummaryApi(summaryParams),
        getHomeServicesProvidersApi({
          city: cleanCity || undefined,
          per_page: 3,
        }),
        api
          .get("v1/bank-auctions", {
            params: {
              city: cleanCity || undefined,
              per_page: 3,
            },
          })
          .then((r) => r.data),
        api
          .get("v1/registry/deeds", {
            params: {
              city: cleanCity || undefined,
              locality: cleanLocality || undefined,
              project_id: entityType === "project" && entityId ? entityId : undefined,
            },
          })
          .then((r) => r.data),
      ];

      if (entityType === "project" && entityId) {
        requests.push(
          api.get(`v1/projects/${entityId}/rera-details`).then((r) => r.data)
        );
      }

      const results = await Promise.allSettled(requests);

      const summaryRes = results[0].status === "fulfilled" ? results[0].value : null;
      const providersRes = results[1].status === "fulfilled" ? results[1].value : null;
      const auctionsRes = results[2].status === "fulfilled" ? results[2].value : null;
      const deedsRes = results[3].status === "fulfilled" ? results[3].value : null;
      const reraRes =
        results[4] && results[4].status === "fulfilled" ? results[4].value : null;

      const allFailed =
        results[0].status === "rejected" &&
        results[1].status === "rejected" &&
        results[2].status === "rejected" &&
        results[3].status === "rejected";

      if (allFailed) {
        setError(t("Unable to load contextual intelligence and marketplace data."));
        return;
      }

      if (summaryRes && !summaryRes.error && summaryRes.data) {
        setSummary(summaryRes.data);
      } else {
        setSummary(null);
      }

      const providerList =
        providersRes?.providers?.data ||
        providersRes?.providers ||
        providersRes?.data?.providers ||
        [];
      setProviders(Array.isArray(providerList) ? providerList.slice(0, 3) : []);

      const auctionList =
        auctionsRes?.auctions?.data ||
        auctionsRes?.auctions ||
        auctionsRes?.data ||
        [];
      setAuctions(Array.isArray(auctionList) ? auctionList.slice(0, 3) : []);

      const deedsList = Array.isArray(deedsRes?.data)
        ? deedsRes.data
        : Array.isArray(deedsRes?.data?.data)
        ? deedsRes.data.data
        : [];
      setDeedsCount(deedsList.length);

      if (reraRes && !reraRes.error && reraRes.data) {
        setReraDetails(reraRes.data);
      } else {
        setReraDetails(null);
      }
    } catch (err) {
      setError(
        err?.message ||
          t("Unable to load contextual intelligence and marketplace data.")
      );
    } finally {
      setLoading(false);
    }
  }, [
    cleanCity,
    cleanState,
    cleanLocality,
    cleanCategory,
    entityType,
    entityId,
    t,
  ]);

  useEffect(() => {
    fetchContextualData();
  }, [fetchContextualData]);

  const intelligenceHref = useMemo(
    () =>
      `/property-intelligence${buildQueryString({
        city: cleanCity,
        state: cleanState,
        locality: cleanLocality,
        property_type: cleanCategory,
        property_id: entityType === "property" ? entityId : undefined,
      })}`,
    [cleanCity, cleanState, cleanLocality, cleanCategory, entityType, entityId]
  );

  const marketplaceHref = useMemo(
    () => `/marketplace${buildQueryString({ city: cleanCity })}`,
    [cleanCity]
  );

  const homeServicesHref = useMemo(
    () =>
      `/home-services${buildQueryString({
        city: cleanCity,
        property_id: entityType === "property" ? entityId : undefined,
      })}`,
    [cleanCity, entityType, entityId]
  );

  const bankAuctionsHref = useMemo(
    () => `/bank-auctions${buildQueryString({ city: cleanCity })}`,
    [cleanCity]
  );

  const reraHref = useMemo(
    () =>
      `/rera-verify${buildQueryString({
        rera_number: reraNumber || reraDetails?.rera_badge?.rera_number || "",
      })}`,
    [reraNumber, reraDetails]
  );

  const bestBank = useMemo(() => {
    const rates = Array.isArray(summary?.bank_rates) ? summary.bank_rates : [];
    if (rates.length === 0) return null;
    return [...rates].sort(
      (a, b) => Number(a.min_interest_rate || 99) - Number(b.min_interest_rate || 99)
    )[0];
  }, [summary]);

  const topBenchmark = useMemo(() => {
    const list = Array.isArray(summary?.jantri_benchmarks)
      ? summary.jantri_benchmarks
      : [];
    return list[0] || null;
  }, [summary]);

  const localityInsight = useMemo(() => {
    const list = Array.isArray(summary?.locality_insights)
      ? summary.locality_insights
      : [];
    return list[0] || null;
  }, [summary]);

  const contextLabel = [cleanLocality, cleanCity, cleanState]
    .filter(Boolean)
    .join(", ");

  if (loading) {
    return (
      <div className="bg-card rounded-2xl border border-border shadow-card p-6 my-6 animate-pulse">
        <div className="h-5 w-1/3 bg-muted rounded mb-3" />
        <div className="h-4 w-1/2 bg-muted rounded mb-5" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <section className="bg-card rounded-2xl border border-border shadow-card overflow-hidden my-6">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t("Contextual Intelligence & Marketplace")}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-foreground">
            {contextLabel
              ? `${t("Market Insights & Services for")} ${contextLabel}`
              : `${t("Market Insights & Services")}${title ? ` — ${title}` : ""}`}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={intelligenceHref}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition"
          >
            <span>{t("Open Intelligence Hub")}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href={marketplaceHref}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-semibold hover:bg-accent transition"
          >
            <span>{t("Explore Marketplace")}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {error ? (
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-destructive/5">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground">{t("Data Unavailable")}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={fetchContextualData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition self-start sm:self-center"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t("Retry")}</span>
          </button>
        </div>
      ) : (
        <div className="p-5 space-y-6">
          {/* Live Intelligence Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Home Loan Benchmark */}
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span className="font-semibold">{t("Best Home Loan Rate")}</span>
                <Landmark className="w-4 h-4 text-primary" />
              </div>
              {bestBank ? (
                <>
                  <div className="text-lg font-extrabold text-foreground">
                    {bestBank.min_interest_rate}%{" "}
                    <span className="text-xs font-medium text-muted-foreground">p.a.</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 truncate">
                    {bestBank.bank_name}
                    {summary?.rbi_repo_rate ? ` • RBI Repo ${summary.rbi_repo_rate}%` : ""}
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground mt-1">
                  {t("No live bank rate data available right now.")}
                </p>
              )}
            </div>

            {/* Jantri / Circle Rate Benchmark */}
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span className="font-semibold">
                  {topBenchmark?.state_nomenclature || t("Circle / Jantri Rate")}
                </span>
                <Scale className="w-4 h-4 text-amber-600" />
              </div>
              {topBenchmark || localityInsight ? (
                <>
                  <div className="text-lg font-extrabold text-foreground">
                    {formatINR(
                      topBenchmark?.govt_jantri_rate_sqft ||
                        localityInsight?.avg_govt_rate_sqft
                    ) || "—"}
                    <span className="text-xs font-medium text-muted-foreground"> / sq.ft</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 truncate">
                    {topBenchmark
                      ? `${topBenchmark.locality || topBenchmark.city} • Market ${
                          formatINR(topBenchmark.avg_market_rate_sqft) || "N/A"
                        }`
                      : `${localityInsight.city} (${localityInsight.benchmarks_count} benchmarks)`}
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground mt-1">
                  {cleanCity
                    ? `${t("No circle rate benchmark found for")} ${cleanCity}.`
                    : t("No circle rate benchmark available.")}
                </p>
              )}
            </div>

            {/* Registry Deeds / Comparables */}
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span className="font-semibold">{t("Registry Deed Records")}</span>
                <FileText className="w-4 h-4 text-sky-600" />
              </div>
              <div className="text-lg font-extrabold text-foreground">
                {deedsCount}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 truncate">
                {deedsCount > 0
                  ? `${t("Verified deeds in")} ${cleanLocality || cleanCity || t("area")}`
                  : t("No recorded deeds matched this location yet.")}
              </p>
            </div>

            {/* RERA / Diligence Status */}
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span className="font-semibold">{t("RERA & Diligence")}</span>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>
              {reraDetails?.rera_badge?.is_verified || reraNumber ? (
                <>
                  <div className="text-sm font-bold text-emerald-600 truncate">
                    {reraDetails?.rera_badge?.status_label || t("RERA Registered")}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 truncate">
                    {reraNumber || reraDetails?.rera_badge?.rera_number}
                  </p>
                </>
              ) : (
                <>
                  <div className="text-lg font-extrabold text-foreground">
                    {summary?.diligence_counts?.verified_rera_projects ?? 0}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {t("Verified RERA projects on platform")}
                  </p>
                </>
              )}
              <Link
                href={reraHref}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary mt-1.5 hover:underline"
              >
                <span>{t("Verify RERA")}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Contextual Marketplace Cards: Home Services & Bank Auctions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Home Services Providers */}
            <div className="rounded-xl border border-border bg-background p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                      <Wrench className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-foreground">
                        {cleanCity
                          ? `${t("Home Services in")} ${cleanCity}`
                          : t("Home Services Marketplace")}
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        {t("Movers, interiors, solar, legal & inspection")}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={homeServicesHref}
                    className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <span>{t("View all")}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {providers.length > 0 ? (
                  <div className="space-y-2">
                    {providers.map((provider) => (
                      <div
                        key={provider.id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-border/70 bg-card text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground truncate">
                            {provider.company_name || provider.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground flex items-center gap-2 truncate">
                            <span>{provider.category || provider.service_type}</span>
                            {provider.city && (
                              <span className="inline-flex items-center gap-0.5">
                                <MapPin className="w-3 h-3" />
                                {provider.city}
                              </span>
                            )}
                          </div>
                        </div>
                        {Number(provider.rating) > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold shrink-0">
                            <Star className="w-3 h-3 fill-current" />
                            {Number(provider.rating).toFixed(1)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-muted/40 text-xs text-muted-foreground">
                    {cleanCity
                      ? `${t("No verified home service providers listed in")} ${cleanCity} ${t("yet.")}`
                      : t("No verified home service providers available yet.")}
                  </div>
                )}
              </div>
            </div>

            {/* Bank Auctions */}
            <div className="rounded-xl border border-border bg-background p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
                      <Gavel className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-foreground">
                        {cleanCity
                          ? `${t("Bank Auctions in")} ${cleanCity}`
                          : t("SARFAESI Bank Auctions")}
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        {t("Distressed & bank-seized properties nearby")}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={bankAuctionsHref}
                    className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <span>{t("View all")}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {auctions.length > 0 ? (
                  <div className="space-y-2">
                    {auctions.map((auction) => (
                      <div
                        key={auction.id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-border/70 bg-card text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground truncate">
                            {auction.title || auction.property_title || auction.bank_name}
                          </div>
                          <div className="text-[11px] text-muted-foreground truncate">
                            {[auction.bank_name, auction.locality || auction.city]
                              .filter(Boolean)
                              .join(" • ")}
                          </div>
                        </div>
                        {formatINR(auction.reserve_price) && (
                          <span className="font-bold text-amber-700 dark:text-amber-300 shrink-0">
                            {formatINR(auction.reserve_price)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-muted/40 text-xs text-muted-foreground">
                    {cleanCity
                      ? `${t("No active bank auctions in")} ${cleanCity} ${t("right now.")}`
                      : t("No active bank auctions available right now.")}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contextual Diligence & Tool Links */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border">
            <Link
              href={`/tax-tds${buildQueryString({ city: cleanCity, state: cleanState })}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/60 hover:bg-muted text-xs font-medium text-foreground transition"
            >
              <Calculator className="w-3.5 h-3.5 text-rose-600" />
              <span>{t("TDS & CGDCR FSI Calculator")}</span>
            </Link>
            <Link
              href="/rent-agreement"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/60 hover:bg-muted text-xs font-medium text-foreground transition"
            >
              <FileText className="w-3.5 h-3.5 text-sky-600" />
              <span>{t("Digital Rent Agreement")}</span>
            </Link>
            <Link
              href="/land-legal"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/60 hover:bg-muted text-xs font-medium text-foreground transition"
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t("Land & Revenue Diligence")}</span>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
