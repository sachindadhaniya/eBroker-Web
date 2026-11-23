"use client";

import React, { useState, useEffect } from "react";
import {
  DollarSign,
  Download,
  RefreshCw,
  Handshake,
  Building2,
  Share2,
  Copy,
  Check,
  PlusCircle,
  ShieldCheck,
  ExternalLink,
  Search,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { getApiHost } from "@/utils/apiBase";
import dynamic from "next/dynamic";

const PortalCommissionDesk = dynamic(
  () => import("@/components/portal/PortalCommissionDesk"),
  { ssr: false }
);

export default function AgencyCommissionsPage({ defaultTab = "COMMISSIONS" }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [commissions, setCommissions] = useState([]);
  const [summary, setSummary] = useState({
    total_accrued_gross: 0,
    total_tds_deducted: 0,
    total_net_payable: 0,
    total_paid: 0,
    total_pending: 0,
  });
  const [empanelments, setEmpanelments] = useState([]);
  const [availableBuilders, setAvailableBuilders] = useState([]);
  const [builderSearch, setBuilderSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Marketing Kit Modal
  const [kitModalData, setKitModalData] = useState(null);
  const [kitLoading, setKitLoading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Apply Empanelment Modal
  const [applyModalBuilder, setApplyModalBuilder] = useState(null);
  const [applyForm, setApplyForm] = useState({
    project_id: "",
    rera_number: "",
    notes: "",
  });
  const [applying, setApplying] = useState(false);

  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    };
  };

  const fetchCommissions = async () => {
    setLoading(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/agency/channel-partners/commissions`, {
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!json.error && json.data) {
        const list = Array.isArray(json.data) ? json.data : json.data.data || [];
        setCommissions(list);
        if (json.summary) {
          setSummary(json.summary);
        }
      } else {
        setCommissions([]);
      }
    } catch (e) {
      console.error("Failed to load commissions", e);
      setCommissions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmpanelments = async () => {
    setLoading(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/agency/channel-partners`, {
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!json.error && json.data) {
        const list = Array.isArray(json.data) ? json.data : json.data.data || [];
        setEmpanelments(list);
      } else {
        setEmpanelments([]);
      }
    } catch (e) {
      console.error("Failed to load empanelments", e);
      setEmpanelments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableBuilders = async () => {
    setLoading(true);
    try {
      const apiUrl = getApiHost();
      let url = `${apiUrl}/api/v1/agency/channel-partners/available-builders`;
      if (builderSearch.trim()) {
        url += `?search=${encodeURIComponent(builderSearch.trim())}`;
      }
      const res = await fetch(url, {
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!json.error && json.data) {
        const list = Array.isArray(json.data) ? json.data : json.data.data || [];
        setAvailableBuilders(list);
      } else {
        setAvailableBuilders([]);
      }
    } catch (e) {
      console.error("Failed to load available builders", e);
      setAvailableBuilders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "COMMISSIONS") {
      fetchCommissions();
    } else if (activeTab === "EMPANELMENTS") {
      fetchEmpanelments();
    } else if (activeTab === "DISCOVER") {
      fetchAvailableBuilders();
    }
  }, [activeTab]);

  const handleOpenMarketingKit = async (empanelmentId) => {
    setKitLoading(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(
        `${apiUrl}/api/v1/agency/channel-partners/marketing-kit/${empanelmentId}`,
        { headers: getHeaders() }
      );
      const json = await res.json();
      if (!json.error && json.data) {
        setKitModalData(json.data);
      } else {
        toast.error(json.message || "Could not load marketing kit");
      }
    } catch (e) {
      toast.error("Error loading marketing kit");
    } finally {
      setKitLoading(false);
    }
  };

  const handleCopyText = (text, label = "Tracking link") => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedUrl(true);
    toast.success(`${label} copied to clipboard!`);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleApplyEmpanelment = async (e) => {
    e.preventDefault();
    if (!applyModalBuilder) return;
    setApplying(true);
    try {
      const apiUrl = getApiHost();
      const payload = {
        builder_id: applyModalBuilder.id,
        project_id: applyForm.project_id ? Number(applyForm.project_id) : null,
        rera_number: applyForm.rera_number || null,
        notes: applyForm.notes || null,
      };
      const res = await fetch(`${apiUrl}/api/v1/agency/channel-partners/apply`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.error) {
        toast.success(json.message || "Empanelment application submitted!");
        setApplyModalBuilder(null);
        setApplyForm({ project_id: "", rera_number: "", notes: "" });
        setActiveTab("EMPANELMENTS");
      } else {
        toast.error(json.message || "Could not submit application");
      }
    } catch (e) {
      toast.error("Network error while submitting application");
    } finally {
      setApplying(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handleExportCsv = () => {
    if (!commissions.length) {
      toast.error("No commission rows available to export.");
      return;
    }
    const headers = [
      "Booking Ref",
      "Builder",
      "Project",
      "Unit",
      "Gross Commission",
      "TDS (5%)",
      "Net Payable",
      "Status",
      "Payout Ref",
    ];
    const rows = commissions.map((c) => [
      c.booking?.booking_reference || `BKG-${c.booking_id}`,
      (c.builder?.name || "Developer").replace(/,/g, " "),
      (c.project?.title || "Project").replace(/,/g, " "),
      c.unit?.unit_number || `Unit #${c.unit_id}`,
      c.gross_commission || 0,
      c.tds_amount || 0,
      c.net_commission_payable || 0,
      c.status || "PENDING",
      c.payout_reference || "",
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `agency_cp_commissions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Commission ledger exported to CSV!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Builder Channel Partner & Commission Hub
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              B2B Empanelments & Sec 194H TDS
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Empanel with verified builders, share your 30-day CP protection links, and track developer brokerage accruals & payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "COMMISSIONS" && (
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV Ledger
            </button>
          )}
          <button
            onClick={() => setActiveTab("DISCOVER")}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Empanel with Builder
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "COMMISSIONS", label: "CP Commission Ledger (Sec 194H)" },
          { id: "EMPANELMENTS", label: "My Builder Empanelments & Tracking Links" },
          { id: "DISCOVER", label: "Discover Builders & Apply" },
          { id: "BOOKING_SPLITS", label: "Agency vs Agent Split Statements" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === t.id
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CP COMMISSIONS LEDGER */}
      {activeTab === "COMMISSIONS" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-xs font-bold uppercase text-slate-400">
                Total Gross Brokerage
              </span>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {formatCurrency(summary.total_accrued_gross)}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Accrued from verified builder bookings
              </p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-xs font-bold uppercase text-slate-400">
                TDS Deducted (Sec 194H)
              </span>
              <div className="text-2xl font-extrabold text-amber-600 mt-1">
                {formatCurrency(summary.total_tds_deducted)}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                5% Statutory Tax Deducted at Source
              </p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-xs font-bold uppercase text-slate-400">
                Total Net Received
              </span>
              <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                {formatCurrency(summary.total_paid)}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Cleared disbursements into agency account
              </p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <span className="text-xs font-bold uppercase text-slate-400">
                Pending Clearance
              </span>
              <div className="text-2xl font-extrabold text-blue-600 mt-1">
                {formatCurrency(summary.total_pending)}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Approved commissions awaiting bank payout
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600 mx-auto" />
              <p className="text-xs text-slate-500">Loading commission records...</p>
            </div>
          ) : commissions.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="p-3 bg-emerald-50 text-emerald-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                No Commission Records Yet
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                When you register as an authorized Channel Partner (CP) with builders and book units on behalf of your buyers, your brokerage vouchers will appear here.
              </p>
              <button
                onClick={() => setActiveTab("DISCOVER")}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
              >
                Browse Builders for Empanelment
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b">
                  <tr>
                    <th className="py-3 px-4">Booking Ref</th>
                    <th className="py-3 px-4">Developer & Project</th>
                    <th className="py-3 px-4">Unit Sold</th>
                    <th className="py-3 px-4">Rate</th>
                    <th className="py-3 px-4">Gross Comm.</th>
                    <th className="py-3 px-4">TDS (5%)</th>
                    <th className="py-3 px-4">Net Payable</th>
                    <th className="py-3 px-4">UTR / Ref</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {commissions.map((c) => {
                    const isPaid = c.status === "PAID";
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          {c.booking?.booking_reference || `BKG-${c.booking_id}`}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">
                            {c.builder?.name || "Developer"}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {c.project?.title || "Project"}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700">
                          {c.unit?.unit_number || `Unit #${c.unit_id}`}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-700">
                          {c.commission_percentage || 2.0}%
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {formatCurrency(c.gross_commission)}
                        </td>
                        <td className="py-3 px-4 text-amber-700 font-semibold">
                          {formatCurrency(c.tds_amount)}
                        </td>
                        <td className="py-3 px-4 text-emerald-700 font-bold">
                          {formatCurrency(c.net_commission_payable)}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                          {c.payout_reference || "—"}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              isPaid
                                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                : "bg-amber-100 text-amber-800 border-amber-200"
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* TAB 2: MY BUILDER EMPANELMENTS & MARKETING KITS */}
      {activeTab === "EMPANELMENTS" && (
        <div className="space-y-4">
          {loading ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
              <p className="text-xs text-slate-500">Loading your builder empanelments...</p>
            </div>
          ) : empanelments.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="p-3 bg-indigo-50 text-indigo-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                <Handshake className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                No Active Builder Empanelments
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Apply to become an official Channel Partner with builders to receive your unique CP code, marketing kit, and automatic 30-day client visit protection.
              </p>
              <button
                onClick={() => setActiveTab("DISCOVER")}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Discover Builders
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {empanelments.map((emp) => {
                const isApproved = emp.status === "APPROVED";
                return (
                  <div
                    key={emp.id}
                    className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">
                            {emp.builder?.brand_name || emp.builder?.name || "Builder"}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isApproved
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : emp.status === "REJECTED"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {emp.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Project Scope:{" "}
                          <span className="font-semibold text-slate-700">
                            {emp.project?.title || "All Developer Projects"}
                          </span>
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Agreed Slab
                        </span>
                        <span className="text-lg font-black text-emerald-700">
                          {emp.commission_percentage || 2.0}%
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Unique CP Referral Code
                        </span>
                        <span className="font-mono text-xs font-bold text-indigo-900">
                          {emp.cp_code}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCopyText(emp.cp_code, "CP Code")}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy Code
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-[11px] text-slate-500">
                        RERA: <strong className="font-mono">{emp.rera_number || "Verified"}</strong>
                      </span>
                      <button
                        onClick={() => handleOpenMarketingKit(emp.id)}
                        disabled={kitLoading}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Marketing Kit & Links
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DISCOVER BUILDERS & APPLY */}
      {activeTab === "DISCOVER" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={builderSearch}
                onChange={(e) => setBuilderSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchAvailableBuilders()}
                placeholder="Search builders by developer name, brand, or city..."
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              onClick={fetchAvailableBuilders}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
            >
              Search Developers
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
              <p className="text-xs text-slate-500">Loading verified developers...</p>
            </div>
          ) : availableBuilders.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
              <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No Developers Found</h3>
              <p className="text-xs text-slate-500">
                Try clearing your search filter to view all available builders.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableBuilders.map((b) => (
                <div
                  key={b.id}
                  className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {b.brand_name || b.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {b.city || "India"} • RERA: {b.rera_number || "Registered"}
                        </p>
                      </div>
                      {b.is_empaneled && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Empaneled / Applied
                        </span>
                      )}
                    </div>
                    {b.description && (
                      <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                        {b.description}
                      </p>
                    )}
                    {Array.isArray(b.projects) && b.projects.length > 0 && (
                      <div className="mt-3">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                          Active Projects ({b.projects.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {b.projects.slice(0, 4).map((p) => (
                            <span
                              key={p.id}
                              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700"
                            >
                              {p.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => {
                        setApplyModalBuilder(b);
                        setApplyForm({ project_id: "", rera_number: "", notes: "" });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition"
                    >
                      <Handshake className="w-3.5 h-3.5" /> Apply for CP Empanelment
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: BOOKING SPLITS (PortalCommissionDesk) */}
      {activeTab === "BOOKING_SPLITS" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <PortalCommissionDesk
            role="agency"
            title="Agency & Fleet Agent Booking Split Statements (30/70 Split)"
          />
        </div>
      )}

      {/* MODAL: MARKETING KIT & TRACKING LINK */}
      {kitModalData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  CP Marketing Kit & Referral Links
                </h3>
                <p className="text-xs text-slate-500">
                  {kitModalData.builder?.brand_name || kitModalData.builder?.name} • Code:{" "}
                  <strong className="font-mono text-indigo-700">{kitModalData.cp_code}</strong>
                </p>
              </div>
              <button
                onClick={() => setKitModalData(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {kitModalData.project?.tracking_link && (
                <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase text-indigo-700 block">
                    Project Microsite CP Attribution Link ({kitModalData.project.title})
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={kitModalData.project.tracking_link}
                      className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-indigo-200 font-mono text-[11px] text-slate-800"
                    />
                    <button
                      onClick={() =>
                        handleCopyText(kitModalData.project.tracking_link, "Project CP link")
                      }
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold shrink-0 hover:bg-indigo-700"
                    >
                      {copiedUrl ? <Check className="w-3.5 h-3.5" /> : "Copy"}
                    </button>
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Developer Portfolio CP Tracking Link
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={kitModalData.general_tracking_link}
                    className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px] text-slate-800"
                  />
                  <button
                    onClick={() =>
                      handleCopyText(kitModalData.general_tracking_link, "Developer CP link")
                    }
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold shrink-0 hover:bg-slate-800"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">30-Day Gate-Pass Brokerage Protection</div>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    {kitModalData.qr_gate_pass_notice}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setKitModalData(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: APPLY FOR BUILDER EMPANELMENT */}
      {applyModalBuilder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleApplyEmpanelment}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Apply for Channel Partner Empanelment
                </h3>
                <p className="text-xs text-slate-500">
                  Developer: <strong>{applyModalBuilder.brand_name || applyModalBuilder.name}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalBuilder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Target Project (Optional)
                </label>
                <select
                  value={applyForm.project_id}
                  onChange={(e) => setApplyForm({ ...applyForm, project_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="">All Projects under this Builder</option>
                  {Array.isArray(applyModalBuilder.projects) &&
                    applyModalBuilder.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.city})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Agency / Agent RERA Registration No.
                </label>
                <input
                  type="text"
                  value={applyForm.rera_number}
                  onChange={(e) => setApplyForm({ ...applyForm, rera_number: e.target.value })}
                  placeholder="e.g., AG/GJ/AHMEDABAD/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Empanelment Notes / Fleet Strength
                </label>
                <textarea
                  rows={3}
                  value={applyForm.notes}
                  onChange={(e) => setApplyForm({ ...applyForm, notes: e.target.value })}
                  placeholder="Share your agency locality focus or team size..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setApplyModalBuilder(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={applying}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {applying ? "Submitting..." : "Submit CP Application"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
