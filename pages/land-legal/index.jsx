import React, { useEffect, useState } from "react";
import Link from "next/link";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import { useTranslation } from "@/components/context/TranslationContext";
import {
  calculatePlotPriceToggleApi,
  getIntelligenceConfigApi,
  verifyReraRegistrationApi,
} from "@/api/apiRoutes";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  Printer,
  Scale,
  ShieldCheck,
} from "lucide-react";

export default function LandLegalDiligencePage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const [config, setConfig] = useState(null);
  const [reraStates, setReraStates] = useState([]);
  const [reraState, setReraState] = useState("");
  const [reraNumber, setReraNumber] = useState("");
  const [reraLoading, setReraLoading] = useState(false);
  const [reraResult, setReraResult] = useState(null);
  const [reraError, setReraError] = useState(null);

  const [totalPrice, setTotalPrice] = useState(5000000);
  const [area, setArea] = useState(500);
  const [unit, setUnit] = useState("SQYD_VAAR");
  const [unitResult, setUnitResult] = useState(null);
  const [unitLoading, setUnitLoading] = useState(false);
  const [unitError, setUnitError] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState({
    ferfar: false,
    na_order: false,
    title_search: false,
  });

  useEffect(() => {
    let active = true;
    getIntelligenceConfigApi()
      .then((res) => {
        if (!active || !res?.data) return;
        setConfig(res.data);
        const states = Array.isArray(res.data.rera_states) ? res.data.rera_states : [];
        setReraStates(states);
        if (states.length > 0) {
          setReraState((prev) => prev || states[0].code);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleReraLookup = async (e) => {
    e.preventDefault();
    if (!reraNumber.trim()) return;
    setReraLoading(true);
    setReraError(null);
    setReraResult(null);
    try {
      const res = await verifyReraRegistrationApi({
        rera_number: reraNumber.trim(),
        state_code: reraState || undefined,
      });
      if (res && !res.error && res.data) {
        setReraResult(res.data);
      } else {
        setReraError(res?.message || t("No RERA record found."));
      }
    } catch (err) {
      setReraError(err?.message || t("Failed to query RERA registry."));
    } finally {
      setReraLoading(false);
    }
  };

  const handlePlotToggle = async (e) => {
    e.preventDefault();
    setUnitLoading(true);
    setUnitError(null);
    setUnitResult(null);
    try {
      const res = await calculatePlotPriceToggleApi({
        total_price: Number(totalPrice),
        area: Number(area),
        unit,
      });
      if (res && !res.error && res.data) {
        setUnitResult(res.data);
      } else {
        setUnitError(res?.message || t("Unable to compute revenue unit conversion."));
      }
    } catch (err) {
      setUnitError(err?.message || t("Failed to compute revenue unit conversion."));
    } finally {
      setUnitLoading(false);
    }
  };

  const govApis = config?.gov_apis || {};
  const selectedStateObj = reraStates.find((s) => s.code === reraState) || null;
  const completedChecklistCount = Object.values(checkedSteps).filter(Boolean).length;
  const checklistPct = Math.round((completedChecklistCount / 3) * 100);

  return (
    <Layout>
      <MetaData
        title="Land & Revenue Legal Diligence | Square29"
        description="Verify 7/12 extracts, NA/Title Clearance, RERA registrations, and revenue land unit conversions (Vaar, Vigha, Guntha, Acre)."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb
          items={[{ label: t("Land & Revenue Legal Diligence"), href: "/land-legal" }]}
        />
      </div>

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Crisp White Header */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                <Scale className="w-3.5 h-3.5" />
                {t("Land, 7/12 & Title Diligence")}
              </span>
              <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">
                {t("Land & Revenue Legal Diligence")}
              </h1>
              <p className="text-xs md:text-sm text-slate-600">
                {t(
                  "Verify RERA registrations, convert revenue land units (Vaar, Vigha, Guntha, Acre), and inspect live government registry connectivity."
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => typeof window !== "undefined" && window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200"
            >
              <Printer className="w-3.5 h-3.5" />
              {t("Print Summary")}
            </button>
          </div>

          {Object.keys(govApis).length > 0 && (
            <div className="flex flex-wrap gap-2 text-[11px]">
              {Object.entries(govApis).map(([key, enabled]) => (
                <span
                  key={key}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-semibold ${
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 1. RERA & Title Verification */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t("RERA & Title Compliance Lookup")}
                </h2>
                <p className="text-xs text-slate-500">
                  {t("Query official state RERA authorities")}
                </p>
              </div>
            </div>

            <form onSubmit={handleReraLookup} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {t("Select Authority / State")}
                </label>
                <select
                  value={reraState}
                  onChange={(e) => setReraState(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-emerald-500"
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
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {t("RERA Registration Number")}
                </label>
                <input
                  type="text"
                  value={reraNumber}
                  onChange={(e) => setReraNumber(e.target.value)}
                  placeholder="PR/GJ/AHMEDABAD/..."
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={reraLoading}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors disabled:opacity-60"
              >
                {reraLoading ? t("Verifying...") : t("Verify RERA Registration")}
              </button>
            </form>

            {reraError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{reraError}</span>
              </div>
            )}

            {reraResult && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                <div className="font-bold text-emerald-800">
                  {reraResult.project_name || reraResult.rera_number}
                </div>
                {reraResult.promoter_name && (
                  <div className="text-slate-700">
                    {t("Promoter")}: {reraResult.promoter_name}
                  </div>
                )}
                {reraResult.status && (
                  <div className="text-slate-700">
                    {t("Status")}: {reraResult.status}
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <Link
                href="/home-services"
                className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-semibold"
              >
                {t("Book Verified Title & 7/12 Lawyer")}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {selectedStateObj?.portal_url && (
                <a
                  href={selectedStateObj.portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 font-semibold"
                >
                  {t("Official State RERA Portal")}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </section>

          {/* 2. Revenue Land Unit & Price Toggle */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t("7/12 Revenue Land Unit & Price Converter")}
                </h2>
                <p className="text-xs text-slate-500">
                  {t("Convert Vaar, Vigha, Guntha, Acre & Sq.Ft rates via backend engine")}
                </p>
              </div>
            </div>

            <form onSubmit={handlePlotToggle} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Total Price (INR)")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={totalPrice}
                    onChange={(e) => setTotalPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Land Area")}
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    step="0.01"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Input Unit")}
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="SQYD_VAAR">Vaar / Sq.Yd</option>
                    <option value="SQFT">Sq.Ft</option>
                    <option value="VIGHA_GUJ">Gujarat Vigha</option>
                    <option value="GUNTHA">Guntha</option>
                    <option value="ACRE">Acre</option>
                    <option value="SQM">Sq.Meter</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={unitLoading}
                className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold transition-colors disabled:opacity-60"
              >
                {unitLoading ? t("Converting...") : t("Convert Revenue Units")}
              </button>
            </form>

            {unitError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{unitError}</span>
              </div>
            )}

            {unitResult && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-3 text-xs">
                {Object.entries(unitResult).map(([key, val]) => (
                  <div key={key}>
                    <span className="text-[11px] text-slate-500 block capitalize">
                      {key.replace(/_/g, " ")}
                    </span>
                    <span className="font-bold text-cyan-700">
                      {typeof val === "object" && val !== null
                        ? JSON.stringify(val)
                        : String(val ?? "—")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* 7/12 & Title Diligence Checklist */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                {t("Mandatory Pre-Purchase Land & Title Checklist")}
              </h2>
            </div>
            <span className="text-xs font-bold text-indigo-700">
              {completedChecklistCount}/3 {t("Completed")} ({checklistPct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${checklistPct}%` }}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
            <label className="p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={checkedSteps.ferfar}
                onChange={(e) => setCheckedSteps({ ...checkedSteps, ferfar: e.target.checked })}
                className="mt-0.5 rounded border-slate-300 text-indigo-600"
              />
              <div>
                <strong className="text-slate-900 block mb-1">
                  {t("1. 7/12, 8-A & Mutation Entry (Ferfar)")}
                </strong>
                {t(
                  "Verify latest revenue extract, tenure type (Old vs New Tenure), and absence of government encumbrances."
                )}
              </div>
            </label>
            <label className="p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={checkedSteps.na_order}
                onChange={(e) => setCheckedSteps({ ...checkedSteps, na_order: e.target.checked })}
                className="mt-0.5 rounded border-slate-300 text-indigo-600"
              />
              <div>
                <strong className="text-slate-900 block mb-1">
                  {t("2. NA Order & Zone Certificate")}
                </strong>
                {t(
                  "Confirm Non-Agricultural (NA) conversion order, FSI zone (R1/R2/Commercial), and road widening status."
                )}
              </div>
            </label>
            <label className="p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={checkedSteps.title_search}
                onChange={(e) => setCheckedSteps({ ...checkedSteps, title_search: e.target.checked })}
                className="mt-0.5 rounded border-slate-300 text-indigo-600"
              />
              <div>
                <strong className="text-slate-900 block mb-1">
                  {t("3. 30-Year Title Search & RERA")}
                </strong>
                {t(
                  "Obtain Advocate Title Clearance Certificate, Public Notice, and active RERA registration if applicable."
                )}
              </div>
            </label>
          </div>
        </section>
      </div>
    </Layout>
  );
}
