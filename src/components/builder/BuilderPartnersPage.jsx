"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  UserPlus,
  Search,
  DollarSign,
  Handshake,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Copy,
  Check,
  Edit3,
  CreditCard,
} from "lucide-react";
import toast from "react-hot-toast";
import { store } from "@/redux/store";
import { getApiHost } from "@/utils/apiBase";

export default function BuilderPartnersPage() {
  const [activeTab, setActiveTab] = useState("PARTNERS"); // PARTNERS | COMMISSIONS
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Commission Rate Edit Modal
  const [ratePartner, setRatePartner] = useState(null);
  const [newRate, setNewRate] = useState("2.0");
  const [savingRate, setSavingRate] = useState(false);

  // Commissions Ledger Tab State
  const [commissions, setCommissions] = useState([]);
  const [commSummary, setCommSummary] = useState({
    total_accrued_gross: 0,
    total_tds_deducted: 0,
    total_net_payable: 0,
    total_paid: 0,
  });
  const [commLoading, setCommLoading] = useState(false);

  // Record Payout Modal
  const [payoutItem, setPayoutItem] = useState(null);
  const [payoutForm, setPayoutForm] = useState({
    paid_amount: "",
    payout_reference: "",
    notes: "",
  });
  const [recordingPayout, setRecordingPayout] = useState(false);

  const [formData, setFormData] = useState({
    contact: "",
    slab: "2.5",
    notes: "",
  });

  const getAuthToken = () => store.getState()?.User?.jwtToken || null;

  const getHeaders = () => {
    const token = getAuthToken();
    return {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
      Accept: "application/json",
    };
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);

  const fetchPartners = async () => {
    if (!getAuthToken()) {
      setPartners([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const apiUrl = getApiHost();
      let url = `${apiUrl}/api/v1/builder/channel-partners?`;
      if (statusFilter !== "ALL") {
        url += `status=${statusFilter}&`;
      }
      if (search.trim()) {
        url += `search=${encodeURIComponent(search.trim())}&`;
      }

      const res = await fetch(url, { headers: getHeaders() });
      const json = await res.json();
      if (!json.error && json.data) {
        const list = Array.isArray(json.data) ? json.data : json.data.data || [];
        setPartners(list);
      } else {
        setPartners([]);
      }
    } catch (e) {
      console.error("Failed to load channel partners", e);
      setPartners([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCommissions = async () => {
    setCommLoading(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/builder/channel-partners/commissions`, {
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!json.error && json.data) {
        const list = Array.isArray(json.data) ? json.data : json.data.data || [];
        setCommissions(list);
        if (json.summary) setCommSummary(json.summary);
      } else {
        setCommissions([]);
      }
    } catch (e) {
      console.error("Failed to load CP commissions", e);
      setCommissions([]);
    } finally {
      setCommLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "PARTNERS") {
      fetchPartners();
    } else {
      fetchCommissions();
    }
  }, [activeTab, statusFilter]);

  const handleCopyInvite = () => {
    const inviteLink = `${window.location.origin}/agency/channel-partners`;
    navigator.clipboard.writeText(inviteLink);
    setCopiedLink(true);
    toast.success("Channel Partner onboarding link copied to clipboard!");
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleInvitePartner = async (e) => {
    e.preventDefault();
    if (!formData.contact.trim()) {
      toast.error("Please enter partner email or mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/builder/channel-partners/invite`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          contact_identifier: formData.contact.trim(),
          commission_percentage: parseFloat(formData.slab) || 2.0,
          notes: formData.notes,
        }),
      });

      const json = await res.json();
      if (!json.error) {
        toast.success(json.message || "Channel partner authorized successfully!");
        setShowModal(false);
        setFormData({ contact: "", slab: "2.5", notes: "" });
        fetchPartners();
      } else {
        toast.error(json.message || "Failed to invite partner.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to empanel partner. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (partnerId) => {
    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/builder/channel-partners/${partnerId}/approve`, {
        method: "POST",
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!json.error) {
        toast.success("Channel Partner application approved!");
        fetchPartners();
      } else {
        toast.error(json.message || "Approval failed.");
      }
    } catch (e) {
      toast.error("Action could not be completed.");
    }
  };

  const handleReject = async (partnerId) => {
    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/builder/channel-partners/${partnerId}/reject`, {
        method: "POST",
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!json.error) {
        toast.success("Empanelment rejected.");
        fetchPartners();
      } else {
        toast.error(json.message || "Rejection failed.");
      }
    } catch (e) {
      toast.error("Action could not be completed.");
    }
  };

  const handleUpdateRate = async (e) => {
    e.preventDefault();
    if (!ratePartner) return;
    setSavingRate(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(
        `${apiUrl}/api/v1/builder/channel-partners/${ratePartner.id}/commission-rate`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({
            commission_percentage: parseFloat(newRate) || 2.0,
          }),
        }
      );
      const json = await res.json();
      if (!json.error) {
        toast.success("Commission slab updated!");
        setRatePartner(null);
        fetchPartners();
      } else {
        toast.error(json.message || "Failed to update rate.");
      }
    } catch (e) {
      toast.error("Could not update commission rate.");
    } finally {
      setSavingRate(false);
    }
  };

  const handleRecordPayout = async (e) => {
    e.preventDefault();
    if (!payoutItem) return;
    if (!payoutForm.payout_reference.trim()) {
      toast.error("Please enter UTR / Cheque reference number.");
      return;
    }
    setRecordingPayout(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(
        `${apiUrl}/api/v1/builder/channel-partners/commissions/${payoutItem.id}/mark-paid`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            paid_amount: parseFloat(payoutForm.paid_amount) || payoutItem.net_commission_payable,
            payout_reference: payoutForm.payout_reference.trim(),
            notes: payoutForm.notes || null,
          }),
        }
      );
      const json = await res.json();
      if (!json.error) {
        toast.success("Commission payout marked as PAID and synced with booking!");
        setPayoutItem(null);
        setPayoutForm({ paid_amount: "", payout_reference: "", notes: "" });
        fetchCommissions();
      } else {
        toast.error(json.message || "Failed to record payout.");
      }
    } catch (e) {
      toast.error("Network error while recording payout.");
    } finally {
      setRecordingPayout(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <Handshake className="w-3.5 h-3.5 text-amber-400" />
            B2B Channel Distribution & Empanelment
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Channel Partner (CP) Network & Broker Desk
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Manage authorized channel partner brokerages, register client mandate locks to prevent brokerage conflict, adjust commission slabs, and settle Sec 194H TDS payouts.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("PARTNERS")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === "PARTNERS"
                ? "bg-amber-600 text-white shadow-sm"
                : "bg-card text-muted-foreground border border-border hover:bg-muted hover:text-foreground"
            }`}
          >
            Authorized CP Network
          </button>
          <button
            onClick={() => setActiveTab("COMMISSIONS")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === "COMMISSIONS"
                ? "bg-amber-600 text-white shadow-sm"
                : "bg-card text-muted-foreground border border-border hover:bg-muted hover:text-foreground"
            }`}
          >
            CP Commission Ledger & UTR Payouts
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-card border border-border text-foreground hover:bg-muted shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedLink ? "Link Copied" : "Copy Invite Link"}
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserPlus className="w-3.5 h-3.5" /> Empanel Channel Partner
          </button>
        </div>
      </div>

      {/* TAB 1: PARTNERS LIST */}
      {activeTab === "PARTNERS" && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && fetchPartners()}
                  placeholder="Search firm, code, RERA..."
                  className="w-full ps-9 pe-4 py-2 text-xs bg-background border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-sm"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs px-3 py-2 bg-background border border-input rounded-xl text-foreground font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="ALL">All Status</option>
                <option value="APPROVED">Approved Active</option>
                <option value="PENDING">Pending Review</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center bg-card text-card-foreground rounded-2xl border border-border shadow-card space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-amber-600 dark:text-amber-400 mx-auto" />
              <p className="text-xs text-muted-foreground">Loading channel partner network...</p>
            </div>
          ) : partners.length === 0 ? (
            <div className="p-12 text-center bg-card text-card-foreground rounded-2xl border border-border shadow-card space-y-3">
              <div className="p-3 bg-amber-500/15 text-amber-600 dark:text-amber-400 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-foreground">No Channel Partners Found</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Authorize local brokerages and top-tier real estate consultants to market your projects. Their client visit registrations and broker payouts will be tracked here.
              </p>
            </div>
          ) : (
            <div className="bg-card text-card-foreground rounded-2xl border border-border overflow-x-auto shadow-card">
              <table className="w-full text-start text-xs">
                <thead className="bg-muted/60 text-muted-foreground uppercase font-semibold border-b border-border">
                  <tr>
                    <th className="py-3 px-4 text-start">CP Agency / Broker</th>
                    <th className="py-3 px-4 text-start">Unique CP Code</th>
                    <th className="py-3 px-4 text-start">RERA Number</th>
                    <th className="py-3 px-4 text-start">Commission Slab</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {partners.map((p) => {
                    const partnerName = p.agency?.name || p.broker?.name || "Independent Partner";
                    const rera = p.rera_number || p.agency?.rera_number || "Applied / Exempt";
                    const isApproved = p.status === "APPROVED";
                    const isPending = p.status === "PENDING";

                    return (
                      <tr key={p.id} className="hover:bg-muted/40 transition">
                        <td className="py-3.5 px-4 font-bold text-foreground">
                          <div>{partnerName}</div>
                          <div className="text-[11px] text-muted-foreground font-normal">
                            {p.broker?.mobile || p.broker?.email}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-amber-700 dark:text-amber-300">
                          {p.cp_code}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-muted-foreground">{rera}</td>
                        <td className="py-3.5 px-4 text-amber-700 dark:text-amber-300 font-bold">
                          <div className="inline-flex items-center gap-1.5">
                            <span>{p.commission_percentage}%</span>
                            <button
                              onClick={() => {
                                setRatePartner(p);
                                setNewRate(String(p.commission_percentage || 2.0));
                              }}
                              title="Edit Commission Slab"
                              className="p-1 rounded-md text-muted-foreground hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isApproved
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                                : isPending
                                ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30"
                                : "bg-destructive/15 text-destructive border-destructive/30"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-end">
                          {isPending ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => handleApprove(p.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <CheckCircle2 className="w-3 h-3" /> Approve
                              </button>
                              <button
                                onClick={() => handleReject(p.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-destructive/15 hover:bg-destructive/25 text-destructive shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <XCircle className="w-3 h-3" /> Reject
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setRatePartner(p);
                                setNewRate(String(p.commission_percentage || 2.0));
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-border text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Edit3 className="w-3 h-3" /> Slab
                            </button>
                          )}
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

      {/* TAB 2: CP COMMISSIONS LEDGER & PAYOUTS */}
      {activeTab === "COMMISSIONS" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-card text-card-foreground border border-border rounded-2xl shadow-card">
              <span className="text-[11px] font-bold uppercase text-muted-foreground">Gross Accrued</span>
              <div className="text-xl font-black text-foreground mt-1">
                {formatCurrency(commSummary.total_accrued_gross)}
              </div>
            </div>
            <div className="p-4 bg-card text-card-foreground border border-border rounded-2xl shadow-card">
              <span className="text-[11px] font-bold uppercase text-muted-foreground">
                Sec 194H TDS (5%)
              </span>
              <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {formatCurrency(commSummary.total_tds_deducted)}
              </div>
            </div>
            <div className="p-4 bg-card text-card-foreground border border-border rounded-2xl shadow-card">
              <span className="text-[11px] font-bold uppercase text-muted-foreground">Net Payable</span>
              <div className="text-xl font-black text-primary mt-1">
                {formatCurrency(commSummary.total_net_payable)}
              </div>
            </div>
            <div className="p-4 bg-card text-card-foreground border border-border rounded-2xl shadow-card">
              <span className="text-[11px] font-bold uppercase text-muted-foreground">Disbursed Paid</span>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                {formatCurrency(commSummary.total_paid)}
              </div>
            </div>
          </div>

          {commLoading ? (
            <div className="p-12 text-center bg-card text-card-foreground rounded-2xl border border-border shadow-card space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-amber-600 dark:text-amber-400 mx-auto" />
              <p className="text-xs text-muted-foreground">Loading CP commission vouchers...</p>
            </div>
          ) : commissions.length === 0 ? (
            <div className="p-12 text-center bg-card text-card-foreground rounded-2xl border border-border shadow-card space-y-3">
              <div className="p-3 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                No Channel Partner Commissions Accrued Yet
              </h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Commissions are automatically accrued with 5% Sec 194H TDS whenever a unit booking is converted with an authorized Channel Partner code.
              </p>
            </div>
          ) : (
            <div className="bg-card text-card-foreground rounded-2xl border border-border overflow-x-auto shadow-card">
              <table className="w-full text-start text-xs">
                <thead className="bg-muted/60 text-muted-foreground uppercase font-semibold border-b border-border">
                  <tr>
                    <th className="py-3 px-4 text-start">Booking / Unit</th>
                    <th className="py-3 px-4 text-start">Channel Partner</th>
                    <th className="py-3 px-4 text-start">Gross</th>
                    <th className="py-3 px-4 text-start">TDS (5%)</th>
                    <th className="py-3 px-4 text-start">Net Payable</th>
                    <th className="py-3 px-4 text-start">Status</th>
                    <th className="py-3 px-4 text-end">Payout Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {commissions.map((c) => {
                    const isPaid = c.status === "PAID";
                    return (
                      <tr key={c.id} className="hover:bg-muted/40 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-foreground">
                            {c.booking?.booking_reference || `BKG-${c.booking_id}`}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {c.project?.title || "Project"} • {c.unit?.unit_number || `Unit #${c.unit_id}`}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-foreground">
                            {c.agency?.name || c.broker?.name || "Channel Partner"}
                          </div>
                          <div className="text-[11px] font-mono text-amber-700 dark:text-amber-300">
                            {c.channel_partner?.cp_code || "DIRECT"} ({c.commission_percentage}%)
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-foreground">
                          {formatCurrency(c.gross_commission)}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-amber-700 dark:text-amber-300">
                          {formatCurrency(c.tds_amount)}
                        </td>
                        <td className="py-3.5 px-4 font-black text-emerald-700 dark:text-emerald-300">
                          {formatCurrency(c.net_commission_payable)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isPaid
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30"
                            }`}
                          >
                            {c.status}
                          </span>
                          {c.payout_reference && (
                            <div className="text-[10px] font-mono text-muted-foreground mt-0.5">
                              UTR: {c.payout_reference}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-end">
                          {!isPaid ? (
                            <button
                              onClick={() => {
                                setPayoutItem(c);
                                setPayoutForm({
                                  paid_amount: String(c.net_commission_payable || 0),
                                  payout_reference: "",
                                  notes: "",
                                });
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <CreditCard className="w-3.5 h-3.5" /> Record Payout
                            </button>
                          ) : (
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                              Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Empanelment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 shadow-soft-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-foreground">Empanel Channel Partner</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-muted-foreground hover:text-foreground text-lg font-bold rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleInvitePartner} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Partner Email or Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  placeholder="e.g. broker@agency.in or 9825012345"
                  className="w-full px-3 py-2 text-xs bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Agreed Commission Slab (%)
                </label>
                <select
                  value={formData.slab}
                  onChange={(e) => setFormData({ ...formData, slab: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <option value="1.5">1.5% Base Brokerage</option>
                  <option value="2.0">2.0% Standard Builder Rate</option>
                  <option value="2.5">2.5% Prime Partner Slab</option>
                  <option value="3.0">3.0% High-Volume Agency Slab</option>
                  <option value="3.5">3.5% Elite VIP Partner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Agreement Notes / Special Terms (Optional)
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Valid for all Phase-1 Tower bookings"
                  className="w-full px-3 py-2 text-xs bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-bold rounded-xl border border-border hover:bg-muted text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {submitting ? "Empaneling..." : "Empanel & Issue CP Code"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Commission Rate Modal */}
      {ratePartner && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleUpdateRate}
            className="bg-card text-card-foreground border border-border rounded-2xl max-w-sm w-full p-6 shadow-soft-lg space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-foreground">Update Commission Slab</h3>
              <button
                type="button"
                onClick={() => setRatePartner(null)}
                className="text-muted-foreground hover:text-foreground text-lg font-bold rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Partner:{" "}
              <strong className="text-foreground">
                {ratePartner.agency?.name || ratePartner.broker?.name} ({ratePartner.cp_code})
              </strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                New Commission Percentage (0% - 10%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                required
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRatePartner(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-border text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingRate}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {savingRate ? "Saving..." : "Save Slab"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Record Commission Payout Modal */}
      {payoutItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleRecordPayout}
            className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 shadow-soft-lg space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-foreground">Record CP Commission Payout</h3>
              <button
                type="button"
                onClick={() => setPayoutItem(null)}
                className="text-muted-foreground hover:text-foreground text-lg font-bold rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                ✕
              </button>
            </div>
            <div className="p-3 rounded-xl bg-muted/50 border border-border text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gross Brokerage:</span>
                <strong className="text-foreground">{formatCurrency(payoutItem.gross_commission)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sec 194H TDS (5%):</span>
                <strong className="text-amber-700 dark:text-amber-300">-{formatCurrency(payoutItem.tds_amount)}</strong>
              </div>
              <div className="flex justify-between border-t border-border pt-1">
                <span className="font-bold text-foreground">Net Disbursement:</span>
                <strong className="text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(payoutItem.net_commission_payable)}
                </strong>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Paid Amount (INR) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={payoutForm.paid_amount}
                onChange={(e) => setPayoutForm({ ...payoutForm, paid_amount: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Bank UTR / RTGS / Cheque Reference *
              </label>
              <input
                type="text"
                required
                value={payoutForm.payout_reference}
                onChange={(e) =>
                  setPayoutForm({ ...payoutForm, payout_reference: e.target.value })
                }
                placeholder="e.g. HDFCR520261123001982"
                className="w-full px-3 py-2 text-xs bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Settlement Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={payoutForm.notes}
                onChange={(e) => setPayoutForm({ ...payoutForm, notes: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayoutItem(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-border text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={recordingPayout}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {recordingPayout ? "Recording..." : "Confirm & Mark Paid"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
