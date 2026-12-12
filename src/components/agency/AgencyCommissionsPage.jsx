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
import { store } from "@/redux/store";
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

  const getAuthToken = () => store.getState()?.User?.jwtToken || null;

  const getHeaders = () => {
    const token = getAuthToken();
    return {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
      Accept: "application/json",
    };
  };

  const fetchCommissions = async () => {
    if (!getAuthToken()) {
      setCommissions([]);
      setLoading(false);
      return;
    }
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
    if (!getAuthToken()) {
      setEmpanelments([]);
      setLoading(false);
      return;
    }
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Builder Channel Partner & Commission Hub
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              B2B Empanelments & Sec 194H TDS
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Empanel with verified builders, share your 30-day CP protection links, and track developer brokerage accruals & payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "COMMISSIONS" && (
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-border bg-card hover:bg-muted text-foreground shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV Ledger
            </button>
          )}
          <button
            onClick={() => setActiveTab("DISCOVER")}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Empanel with Builder
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { id: "COMMISSIONS", label: "CP Commission Ledger (Sec 194H)" },
          { id: "EMPANELMENTS", label: "My Builder Empanelments & Tracking Links" },
          { id: "DISCOVER", label: "Discover Builders & Apply" },
          { id: "BOOKING_SPLITS", label: "Agency vs Agent Split Statements" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === t.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground border border-border hover:bg-muted hover:text-foreground"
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
            <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                Total Gross Brokerage
              </span>
              <div className="text-2xl font-extrabold text-foreground mt-1">
                {formatCurrency(summary.total_accrued_gross)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Accrued from verified builder bookings
              </p>
            </div>

            <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                TDS Deducted (Sec 194H)
              </span>
              <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                {formatCurrency(summary.total_tds_deducted)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                5% Statutory Tax Deducted at Source
              </p>
            </div>

            <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                Total Net Received
              </span>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {formatCurrency(summary.total_paid)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Cleared disbursements into agency account
              </p>
            </div>

            <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                Pending Clearance
              </span>
              <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
                {formatCurrency(summary.total_pending)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Approved commissions awaiting bank payout
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600 dark:text-emerald-400 mx-auto" />
              <p className="text-xs text-muted-foreground">Loading commission records...</p>
            </div>
          ) : commissions.length === 0 ? (
            <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-3">
              <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                No Commission Records Yet
              </h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                When you register as an authorized Channel Partner (CP) with builders and book units on behalf of your buyers, your brokerage vouchers will appear here.
              </p>
              <button
                onClick={() => setActiveTab("DISCOVER")}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Browse Builders for Empanelment
              </button>
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
              <table className="w-full text-start text-xs">
                <thead className="bg-muted text-muted-foreground uppercase font-semibold border-b border-border">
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
                <tbody className="divide-y divide-border">
                  {commissions.map((c) => {
                    const isPaid = c.status === "PAID";
                    return (
                      <tr key={c.id} className="hover:bg-muted/60 transition">
                        <td className="py-3 px-4 font-mono font-bold text-foreground">
                          {c.booking?.booking_reference || `BKG-${c.booking_id}`}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-foreground">
                            {c.builder?.name || "Developer"}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {c.project?.title || "Project"}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium text-foreground">
                          {c.unit?.unit_number || `Unit #${c.unit_id}`}
                        </td>
                        <td className="py-3 px-4 font-semibold text-foreground">
                          {c.commission_percentage || 2.0}%
                        </td>
                        <td className="py-3 px-4 font-bold text-foreground">
                          {formatCurrency(c.gross_commission)}
                        </td>
                        <td className="py-3 px-4 text-amber-600 dark:text-amber-400 font-semibold">
                          {formatCurrency(c.tds_amount)}
                        </td>
                        <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold">
                          {formatCurrency(c.net_commission_payable)}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-muted-foreground">
                          {c.payout_reference || "—"}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              isPaid
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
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
            <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-primary mx-auto" />
              <p className="text-xs text-muted-foreground">Loading your builder empanelments...</p>
            </div>
          ) : empanelments.length === 0 ? (
            <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-3">
              <div className="p-3 bg-primary/10 text-primary w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                <Handshake className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                No Active Builder Empanelments
              </h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Apply to become an official Channel Partner with builders to receive your unique CP code, marketing kit, and automatic 30-day client visit protection.
              </p>
              <button
                onClick={() => setActiveTab("DISCOVER")}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                    className="p-5 bg-card rounded-2xl border border-border shadow-card flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-foreground">
                            {emp.builder?.brand_name || emp.builder?.name || "Builder"}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isApproved
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                                : emp.status === "REJECTED"
                                ? "bg-destructive/10 text-destructive border-destructive/20"
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                            }`}
                          >
                            {emp.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Project Scope:{" "}
                          <span className="font-semibold text-foreground">
                            {emp.project?.title || "All Developer Projects"}
                          </span>
                        </p>
                      </div>

                      <div className="text-end">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                          Agreed Slab
                        </span>
                        <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                          {emp.commission_percentage || 2.0}%
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-muted border border-border flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                          Unique CP Referral Code
                        </span>
                        <span className="font-mono text-xs font-bold text-primary">
                          {emp.cp_code}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCopyText(emp.cp_code, "CP Code")}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-card border border-border hover:bg-muted text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy Code
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <span className="text-[11px] text-muted-foreground">
                        RERA: <strong className="font-mono text-foreground">{emp.rera_number || "Verified"}</strong>
                      </span>
                      <button
                        onClick={() => handleOpenMarketingKit(emp.id)}
                        disabled={kitLoading}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-primary/10 text-primary hover:bg-primary/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              <Search className="w-4 h-4 text-muted-foreground absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={builderSearch}
                onChange={(e) => setBuilderSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchAvailableBuilders()}
                placeholder="Search builders by developer name, brand, or city..."
                className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <button
              onClick={fetchAvailableBuilders}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Search Developers
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-primary mx-auto" />
              <p className="text-xs text-muted-foreground">Loading verified developers...</p>
            </div>
          ) : availableBuilders.length === 0 ? (
            <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-2">
              <Building2 className="w-8 h-8 text-muted-foreground mx-auto" />
              <h3 className="text-sm font-bold text-foreground">No Developers Found</h3>
              <p className="text-xs text-muted-foreground">
                Try clearing your search filter to view all available builders.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableBuilders.map((b) => (
                <div
                  key={b.id}
                  className="p-5 bg-card rounded-2xl border border-border shadow-card flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-foreground">
                          {b.brand_name || b.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {b.city || "India"} • RERA: {b.rera_number || "Registered"}
                        </p>
                      </div>
                      {b.is_empaneled && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          Empaneled / Applied
                        </span>
                      )}
                    </div>
                    {b.description && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {b.description}
                      </p>
                    )}
                    {Array.isArray(b.projects) && b.projects.length > 0 && (
                      <div className="mt-3">
                        <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                          Active Projects ({b.projects.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {b.projects.slice(0, 4).map((p) => (
                            <span
                              key={p.id}
                              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-muted text-foreground"
                            >
                              {p.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-border flex justify-end">
                    <button
                      onClick={() => {
                        setApplyModalBuilder(b);
                        setApplyForm({ project_id: "", rera_number: "", notes: "" });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        <div className="bg-card rounded-2xl border border-border shadow-card p-4">
          <PortalCommissionDesk
            role="agency"
            title="Agency & Fleet Agent Booking Split Statements (30/70 Split)"
          />
        </div>
      )}

      {/* MODAL: MARKETING KIT & TRACKING LINK */}
      {kitModalData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl max-w-lg w-full p-6 shadow-card border border-border space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  CP Marketing Kit & Referral Links
                </h3>
                <p className="text-xs text-muted-foreground">
                  {kitModalData.builder?.brand_name || kitModalData.builder?.name} • Code:{" "}
                  <strong className="font-mono text-primary">{kitModalData.cp_code}</strong>
                </p>
              </div>
              <button
                onClick={() => setKitModalData(null)}
                className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {kitModalData.project?.tracking_link && (
                <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase text-primary block">
                    Project Microsite CP Attribution Link ({kitModalData.project.title})
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={kitModalData.project.tracking_link}
                      className="w-full bg-background px-2.5 py-1.5 rounded-xl border border-input font-mono text-[11px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <button
                      onClick={() =>
                        handleCopyText(kitModalData.project.tracking_link, "Project CP link")
                      }
                      className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground font-bold shrink-0 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {copiedUrl ? <Check className="w-3.5 h-3.5" /> : "Copy"}
                    </button>
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-muted border border-border space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                  Developer Portfolio CP Tracking Link
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={kitModalData.general_tracking_link}
                    className="w-full bg-background px-2.5 py-1.5 rounded-xl border border-input font-mono text-[11px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    onClick={() =>
                      handleCopyText(kitModalData.general_tracking_link, "Developer CP link")
                    }
                    className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground font-bold shrink-0 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-foreground flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">30-Day Gate-Pass Brokerage Protection</div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {kitModalData.qr_gate_pass_notice}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setKitModalData(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-muted text-foreground hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: APPLY FOR BUILDER EMPANELMENT */}
      {applyModalBuilder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleApplyEmpanelment}
            className="bg-card rounded-2xl max-w-md w-full p-6 shadow-card border border-border space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Apply for Channel Partner Empanelment
                </h3>
                <p className="text-xs text-muted-foreground">
                  Developer: <strong className="text-foreground">{applyModalBuilder.brand_name || applyModalBuilder.name}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalBuilder(null)}
                className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  Target Project (Optional)
                </label>
                <select
                  value={applyForm.project_id}
                  onChange={(e) => setApplyForm({ ...applyForm, project_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                <label className="block font-bold text-foreground mb-1">
                  Agency / Agent RERA Registration No.
                </label>
                <input
                  type="text"
                  value={applyForm.rera_number}
                  onChange={(e) => setApplyForm({ ...applyForm, rera_number: e.target.value })}
                  placeholder="e.g., AG/GJ/AHMEDABAD/..."
                  className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  Empanelment Notes / Fleet Strength
                </label>
                <textarea
                  rows={3}
                  value={applyForm.notes}
                  onChange={(e) => setApplyForm({ ...applyForm, notes: e.target.value })}
                  placeholder="Share your agency locality focus or team size..."
                  className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setApplyModalBuilder(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-muted text-foreground hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={applying}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
