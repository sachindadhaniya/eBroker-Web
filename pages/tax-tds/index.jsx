import React, { useEffect, useMemo, useState } from "react";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import { useTranslation } from "@/components/context/TranslationContext";
import {
  calculateCgdcrFsiApi,
  getBookingTdsLedgerApi,
  getIntelligenceSummaryApi,
} from "@/api/apiRoutes";
import {
  AlertCircle,
  Building2,
  Calculator,
  Check,
  Copy,
  FileText,
  Percent,
  Printer,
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

export default function TaxTdsAndFsiPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const [propertyValue, setPropertyValue] = useState(7500000);
  const [buyerGender, setBuyerGender] = useState("female");
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState("");
  const [benchmarks, setBenchmarks] = useState([]);
  const [loadingBenchmarks, setLoadingBenchmarks] = useState(true);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [plotAreaSqyd, setPlotAreaSqyd] = useState(500);
  const [roadWidthMeters, setRoadWidthMeters] = useState(18);
  const [zone, setZone] = useState("R1");
  const [jantriRateSqyd, setJantriRateSqyd] = useState(25000);
  const [fsiLoading, setFsiLoading] = useState(false);
  const [fsiResult, setFsiResult] = useState(null);
  const [fsiError, setFsiError] = useState(null);

  const [bookingIdInput, setBookingIdInput] = useState("");
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [ledgerItems, setLedgerItems] = useState(null);
  const [ledgerError, setLedgerError] = useState(null);

  useEffect(() => {
    let active = true;
    getIntelligenceSummaryApi()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data?.jantri_benchmarks)
          ? res.data.jantri_benchmarks
          : [];
        setBenchmarks(list);
        if (list.length > 0) {
          setSelectedBenchmarkId(String(list[0].id));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingBenchmarks(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedBenchmark = useMemo(
    () => benchmarks.find((b) => String(b.id) === String(selectedBenchmarkId)) || null,
    [benchmarks, selectedBenchmarkId]
  );

  const tdsApplicable = Number(propertyValue) >= 5000000;
  const tdsAmount = tdsApplicable ? Number(propertyValue) * 0.01 : 0;
  const netPayableToSeller = Math.max(0, Number(propertyValue) - tdsAmount);

  const stampPct = selectedBenchmark
    ? buyerGender === "female"
      ? Number(selectedBenchmark.stamp_duty_female_pct ?? selectedBenchmark.applicable_stamp_duty_pct ?? 0)
      : Number(selectedBenchmark.stamp_duty_male_pct ?? selectedBenchmark.applicable_stamp_duty_pct ?? 0)
    : 0;
  const regPct = selectedBenchmark ? Number(selectedBenchmark.registration_fee_pct ?? 0) : 0;
  const stampDutyAmount = (Number(propertyValue) * stampPct) / 100;
  const registrationAmount = (Number(propertyValue) * regPct) / 100;
  const totalOutlay = Number(propertyValue) + stampDutyAmount + registrationAmount;

  const handleCopySummary = () => {
    const text = [
      `Property Value: ${formatINR(propertyValue)}`,
      `Section 194-IA 1% TDS: ${formatINR(tdsAmount)} (${tdsApplicable ? "Mandatory" : "Exempt"})`,
      `Net Payable to Seller: ${formatINR(netPayableToSeller)}`,
      `Stamp Duty (${stampPct}%): ${formatINR(stampDutyAmount)}`,
      `Registration Fee (${regPct}%): ${formatINR(registrationAmount)}`,
      `Total Estimated Outlay: ${formatINR(totalOutlay)}`,
    ].join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setCopiedSummary(true);
        setTimeout(() => setCopiedSummary(false), 2000);
      });
    }
  };

  const handleFsiCalculate = async (e) => {
    e.preventDefault();
    setFsiLoading(true);
    setFsiError(null);
    setFsiResult(null);
    try {
      const res = await calculateCgdcrFsiApi({
        plot_area_sqyd: Number(plotAreaSqyd),
        road_width_meters: Number(roadWidthMeters),
        zone,
        jantri_rate_sqyd: Number(jantriRateSqyd),
      });
      if (res && !res.error && res.calculation) {
        setFsiResult(res.calculation);
      } else {
        setFsiError(res?.message || t("Unable to calculate CGDCR FSI."));
      }
    } catch (err) {
      setFsiError(err?.message || t("Failed to connect to CGDCR FSI calculator."));
    } finally {
      setFsiLoading(false);
    }
  };

  const handleLedgerLookup = async (e) => {
    e.preventDefault();
    if (!bookingIdInput.trim()) return;
    setLedgerLoading(true);
    setLedgerError(null);
    setLedgerItems(null);
    try {
      const res = await getBookingTdsLedgerApi(bookingIdInput.trim());
      if (res && !res.error) {
        setLedgerItems(Array.isArray(res.ledger) ? res.ledger : []);
      } else {
        setLedgerError(res?.message || t("Unable to load booking TDS ledger."));
      }
    } catch (err) {
      setLedgerError(err?.message || t("Failed to fetch booking TDS ledger."));
    } finally {
      setLedgerLoading(false);
    }
  };

  return (
    <Layout>
      <MetaData
        title="Section 194-IA 1% TDS, Stamp Duty & CGDCR FSI Calculator | Square29"
        description="Calculate Section 194-IA 1% TDS on property purchases, state stamp duty & registration charges from live Jantri benchmarks, and CGDCR FSI buildable area."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb
          items={[{ label: t("Section 194-IA TDS & CGDCR FSI"), href: "/tax-tds" }]}
        />
      </div>

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Crisp White Header + KPI Strip */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                <Percent className="w-3.5 h-3.5" />
                {t("Tax & Urban Planning Suite")}
              </span>
              <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">
                {t("Section 194-IA 1% TDS, Stamp Duty & CGDCR FSI")}
              </h1>
              <p className="text-xs md:text-sm text-slate-600">
                {t(
                  "Compute mandatory 1% TDS for transactions ≥ ₹50 Lakhs, estimate state registration costs using live Jantri benchmarks, and calculate permissible CGDCR FSI."
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200"
              >
                {copiedSummary ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedSummary ? t("Copied") : t("Copy Summary")}
              </button>
              <button
                type="button"
                onClick={() => typeof window !== "undefined" && window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200"
              >
                <Printer className="w-3.5 h-3.5" />
                {t("Print")}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("1% TDS Payable")}</span>
              <span className="text-lg font-black text-amber-600">{formatINR(tdsAmount)}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Net to Seller")}</span>
              <span className="text-lg font-black text-emerald-600">
                {formatINR(netPayableToSeller)}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Stamp + Reg.")}</span>
              <span className="text-lg font-black text-indigo-600">
                {formatINR(stampDutyAmount + registrationAmount)}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">{t("Total Buyer Outlay")}</span>
              <span className="text-lg font-black text-slate-900">{formatINR(totalOutlay)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 1. Section 194-IA 1% TDS & Stamp Duty Calculator */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t("Section 194-IA 1% TDS & Stamp Duty")}
                </h2>
                <p className="text-xs text-slate-500">
                  {t("Form 26QB / 16B compliance & live Jantri stamp duty")}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  {t("Property Consideration Value (INR)")}
                </label>
                <input
                  type="number"
                  min={0}
                  step={100000}
                  value={propertyValue}
                  onChange={(e) => setPropertyValue(Number(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Live Jantri / State Benchmark")}
                  </label>
                  <select
                    value={selectedBenchmarkId}
                    onChange={(e) => setSelectedBenchmarkId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    {loadingBenchmarks ? (
                      <option value="">{t("Loading benchmarks...")}</option>
                    ) : benchmarks.length === 0 ? (
                      <option value="">{t("No benchmarks configured")}</option>
                    ) : (
                      benchmarks.map((b) => (
                        <option key={b.id} value={String(b.id)}>
                          {b.locality}, {b.city} ({b.state})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Buyer Category")}
                  </label>
                  <select
                    value={buyerGender}
                    onChange={(e) => setBuyerGender(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="female">{t("Female Buyer")}</option>
                    <option value="male">{t("Male Buyer")}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-2">
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                <span className="text-slate-600 block">{t("1% TDS (Sec 194-IA)")}</span>
                <span className="text-lg font-extrabold text-amber-700">
                  {formatINR(tdsAmount)}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {tdsApplicable
                    ? t("Mandatory (≥ ₹50 Lakhs)")
                    : t("Exempt (< ₹50 Lakhs)")}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <span className="text-slate-600 block">{t("Net Payable to Seller")}</span>
                <span className="text-lg font-extrabold text-emerald-700">
                  {formatINR(netPayableToSeller)}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {t("After deducting 1% TDS")}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600 block">
                  {t("Stamp Duty")} ({stampPct}%)
                </span>
                <span className="text-base font-bold text-slate-900">
                  {formatINR(stampDutyAmount)}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600 block">
                  {t("Registration Fee")} ({regPct}%)
                </span>
                <span className="text-base font-bold text-slate-900">
                  {formatINR(registrationAmount)}
                </span>
              </div>
            </div>
          </section>

          {/* 2. CGDCR FSI Calculator */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t("CGDCR FSI & Buildable Area Calculator")}
                </h2>
                <p className="text-xs text-slate-500">
                  {t("Live calculation via urban-planning/cgdcr-fsi")}
                </p>
              </div>
            </div>

            <form onSubmit={handleFsiCalculate} className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500 font-semibold mr-1">{t("Zone Presets")}:</span>
                {[
                  { code: "R1", label: "R1" },
                  { code: "R2", label: "R2" },
                  { code: "COMMERCIAL", label: "Commercial" },
                  { code: "GIDC_INDUSTRIAL", label: "GIDC Industrial" },
                ].map((z) => (
                  <button
                    key={z.code}
                    type="button"
                    onClick={() => setZone(z.code)}
                    className={`px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                      zone === z.code
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Plot Area (Sq.Yd)")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={plotAreaSqyd}
                    onChange={(e) => setPlotAreaSqyd(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Road Width (Meters)")}
                  </label>
                  <input
                    type="number"
                    min={3}
                    step="0.5"
                    required
                    value={roadWidthMeters}
                    onChange={(e) => setRoadWidthMeters(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">{t("Zone")}</label>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="R1">R1 (Residential Zone 1)</option>
                    <option value="R2">R2 (Residential Zone 2)</option>
                    <option value="COMMERCIAL">Commercial</option>
                    <option value="GIDC_INDUSTRIAL">GIDC Industrial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    {t("Jantri Rate (₹ / Sq.Yd)")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={jantriRateSqyd}
                    onChange={(e) => setJantriRateSqyd(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={fsiLoading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                <Calculator className="w-4 h-4" />
                {fsiLoading ? t("Calculating...") : t("Calculate CGDCR FSI")}
              </button>
            </form>

            {fsiError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{fsiError}</span>
              </div>
            )}

            {fsiResult && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-3 text-xs">
                {Object.entries(fsiResult).map(([key, val]) => (
                  <div key={key}>
                    <span className="text-[11px] text-slate-500 block capitalize">
                      {key.replace(/_/g, " ")}
                    </span>
                    <span className="font-bold text-emerald-700">
                      {typeof val === "number" ? val.toLocaleString("en-IN") : String(val ?? "—")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* 3. Booking TDS Ledger Lookup */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {t("Booking TDS Ledger Lookup")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("Inspect Section 194-IA Form 26QB / 16B entries for an active booking ID.")}
              </p>
            </div>
            <form onSubmit={handleLedgerLookup} className="flex items-center gap-2 text-xs">
              <input
                type="number"
                min={1}
                value={bookingIdInput}
                onChange={(e) => setBookingIdInput(e.target.value)}
                placeholder={t("Enter Booking ID")}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 w-40"
                required
              />
              <button
                type="submit"
                disabled={ledgerLoading}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-60"
              >
                {ledgerLoading ? t("Loading...") : t("Lookup Ledger")}
              </button>
            </form>
          </div>

          {ledgerError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {ledgerError}
            </div>
          )}

          {ledgerItems && (
            ledgerItems.length === 0 ? (
              <div className="text-center py-6 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-500">
                {t("No TDS ledger entries found for this booking.")}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {ledgerItems.map((entry, idx) => (
                  <div key={entry.id || idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="font-bold text-slate-900">
                      {entry.challan_no || entry.form_16b_ref || `Entry #${entry.id || idx + 1}`}
                    </div>
                    <div className="text-slate-600">
                      {t("Amount")}: {formatINR(entry.tds_amount || entry.amount || 0)} • {t("Status")}: {entry.status || "RECORDED"}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </section>
      </div>
    </Layout>
  );
}
