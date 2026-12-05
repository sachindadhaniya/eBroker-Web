"use client";
import React, { useEffect, useState } from "react";
import { 
  BiCalculator, 
  BiCheckCircle, 
  BiXCircle, 
  BiTimeFive, 
  BiShareAlt, 
  BiSearch, 
  BiPlus, 
  BiCheck, 
  BiX, 
  BiBuildingHouse,
  BiTrendingDown
} from "react-icons/bi";
import { FaWhatsapp } from "react-icons/fa";
import { portalGet, portalPost, portalError } from "@/api/portalApi";

export default function PortalQuoteDesk({ role, title = "Custom Quotations & Unit Cost Sheets" }) {
  const [loading, setLoading] = useState(true);
  const [quotes, setQuotes] = useState([]);
  const [counts, setCounts] = useState({ total: 0, auto_approved: 0, pending_approval: 0, approved: 0, rejected: 0 });
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  // New Quote Modal
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    project_id: 1,
    unit_number: "",
    bhk_type: "3BHK",
    super_builtup_sqft: 1500,
    base_rate_sqft: 6000,
    floor_rise_per_sqft: 50,
    car_parking_charge: 300000,
    clubhouse_charge: 150000,
    possession_charges: 100000,
    discount_per_sqft: 0,
    lumpsum_discount: 0,
    discount_threshold_pct: 3.0,
    customer_name: "",
  });

  // Rejection Modal
  const [rejectingQuoteId, setRejectingQuoteId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const isBuilder = role === "builder" || role === "builder-team";

  const loadQuotes = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedStatus !== "ALL") params.status = selectedStatus;
      if (searchTerm) params.search = searchTerm;
      const data = await portalGet(`workspace/${role}/quotes`, params);
      setQuotes(data?.quotes?.data || []);
      if (data?.counts) setCounts(data.counts);
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuotes();
  }, [role, selectedStatus]);

  // Real-time calculations for cost sheet modal
  const sqft = Number(formData.super_builtup_sqft) || 0;
  const baseRate = Number(formData.base_rate_sqft) || 0;
  const baseCost = sqft * baseRate;
  const floorRise = sqft * (Number(formData.floor_rise_per_sqft) || 0);
  const amenities = (Number(formData.car_parking_charge) || 0) + 
                    (Number(formData.clubhouse_charge) || 0) + 
                    (Number(formData.possession_charges) || 0);
  const netBeforeTax = baseCost + floorRise + amenities;
  const gst = Math.round(netBeforeTax * 0.05);
  const stamp = Math.round(netBeforeTax * 0.05);
  const grossTotal = netBeforeTax + gst + stamp;

  const discPerSqft = Number(formData.discount_per_sqft) || 0;
  const discLumpsum = Number(formData.lumpsum_discount) || 0;
  const totalDiscount = (discPerSqft * sqft) + discLumpsum;
  const discountPct = grossTotal > 0 ? ((totalDiscount / grossTotal) * 100).toFixed(2) : 0;
  const finalPrice = Math.max(0, grossTotal - totalDiscount);
  const isAutoApprovable = Number(discountPct) <= Number(formData.discount_threshold_pct);

  const handleCreateQuote = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setActionMessage(null);
    try {
      const res = await portalPost(`workspace/${role}/quotes`, formData);
      setActionMessage({
        type: "success",
        text: `Quote #${res.quote_number} generated! Status: ${res.approval_status}`
      });
      setShowModal(false);
      loadQuotes();
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (quoteId) => {
    if (!window.confirm("Approve this discounted quotation?")) return;
    setActionLoading(true);
    setActionMessage(null);
    try {
      await portalPost(`workspace/${role}/quotes/${quoteId}/approve`, { notes: "Approved by manager." });
      setActionMessage({ type: "success", text: "Quote approved successfully!" });
      loadQuotes();
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return;
    setActionLoading(true);
    try {
      await portalPost(`workspace/${role}/quotes/${rejectingQuoteId}/reject`, { reason: rejectReason });
      setActionMessage({ type: "success", text: "Quote rejected." });
      setRejectingQuoteId(null);
      setRejectReason("");
      loadQuotes();
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "AUTO_APPROVED":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"><BiCheckCircle className="w-3.5 h-3.5" /> Auto-Approved</span>;
      case "APPROVED_BY_MANAGER":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30"><BiCheck className="w-3.5 h-3.5" /> Manager Approved</span>;
      case "PENDING_MANAGER_APPROVAL":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"><BiTimeFive className="w-3.5 h-3.5" /> Pending Review</span>;
      case "REJECTED_BY_MANAGER":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30"><BiX className="w-3.5 h-3.5" /> Rejected</span>;
      default:
        return <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
            <BiCalculator className="w-6 h-6 text-primary" />
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Generate custom discounted unit cost sheets, manage margin approvals (threshold: 3%), and share direct WhatsApp quotes.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground font-semibold text-xs sm:text-sm transition shadow-sm whitespace-nowrap self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BiPlus className="w-4 h-4" />
          + Generate Custom Quote
        </button>
      </div>

      {actionMessage && (
        <div className={`p-4 rounded-xl text-sm flex items-center justify-between border ${
          actionMessage.type === "success" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" : "bg-destructive/10 text-destructive border-destructive/30"
        }`}>
          <span>{actionMessage.text}</span>
          <button onClick={() => setActionMessage(null)} className="font-bold text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded p-1">✕</button>
        </div>
      )}

      {/* KPI Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => setSelectedStatus("ALL")}
          className={`p-4 rounded-2xl border cursor-pointer transition shadow-card ${selectedStatus === "ALL" ? "border-primary bg-primary/10" : "border-border bg-card hover:bg-muted/40"}`}
        >
          <div className="text-xs text-muted-foreground font-medium">Total Quotes</div>
          <div className="text-xl sm:text-2xl font-bold text-foreground mt-1">{counts.total}</div>
        </div>

        <div 
          onClick={() => setSelectedStatus("AUTO_APPROVED")}
          className={`p-4 rounded-2xl border cursor-pointer transition shadow-card ${selectedStatus === "AUTO_APPROVED" ? "border-emerald-500 bg-emerald-500/10" : "border-border bg-card hover:bg-muted/40"}`}
        >
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Auto-Approved (≤3%)</div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">{counts.auto_approved}</div>
        </div>

        <div 
          onClick={() => setSelectedStatus("PENDING_MANAGER_APPROVAL")}
          className={`p-4 rounded-2xl border cursor-pointer transition shadow-card ${selectedStatus === "PENDING_MANAGER_APPROVAL" ? "border-amber-500 bg-amber-500/10" : "border-border bg-card hover:bg-muted/40"}`}
        >
          <div className="text-xs text-amber-600 dark:text-amber-400 font-medium">Pending Manager Review</div>
          <div className="text-xl sm:text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">{counts.pending_approval}</div>
        </div>

        <div 
          onClick={() => setSelectedStatus("APPROVED_BY_MANAGER")}
          className={`p-4 rounded-2xl border cursor-pointer transition shadow-card ${selectedStatus === "APPROVED_BY_MANAGER" ? "border-blue-500 bg-blue-500/10" : "border-border bg-card hover:bg-muted/40"}`}
        >
          <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">Manager Approved</div>
          <div className="text-xl sm:text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">{counts.approved}</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-card rounded-2xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card">
        <div className="relative flex-1 max-w-md">
          <BiSearch className="w-4 h-4 absolute start-3 top-3 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by quote # or unit number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadQuotes()}
            className="w-full ps-9 pe-4 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <button
          onClick={loadQuotes}
          className="px-3 py-2 text-xs font-semibold rounded-xl bg-muted hover:bg-muted/80 text-foreground self-end sm:self-auto transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Refresh List
        </button>
      </div>

      {/* Quotes Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground text-sm">Loading quotations...</div>
        ) : quotes.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <BiCalculator className="w-10 h-10 mx-auto text-muted-foreground/50 mb-2" />
            <p className="font-semibold text-sm text-foreground">No quotations found.</p>
            <p className="text-xs text-muted-foreground mt-1">Generate a new unit cost sheet to calculate discounted pricing.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                <tr>
                  <th className="py-3 px-4">Quote Ref & Unit</th>
                  <th className="py-3 px-4">Homebuyer</th>
                  <th className="py-3 px-4">Size & Base</th>
                  <th className="py-3 px-4">Discount Offered</th>
                  <th className="py-3 px-4">Final Price</th>
                  <th className="py-3 px-4">Approval Status</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-foreground">
                {quotes.map((q) => (
                  <tr key={q.id} className="hover:bg-muted/40 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-foreground">{q.quote_number}</div>
                      <div className="text-[11px] text-muted-foreground font-medium">{q.unit_number} ({q.bhk_type})</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">{q.customer?.name || "Prospective Buyer"}</div>
                      <div className="text-[10px] text-muted-foreground">{q.customer?.mobile || "—"}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div>{q.super_builtup_sqft} sqft</div>
                      <div className="text-[11px] text-muted-foreground">₹{Number(q.base_rate_sqft).toLocaleString('en-IN')}/sqft</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-rose-600 dark:text-rose-400">-₹{Number(q.spot_discount_total).toLocaleString('en-IN')}</div>
                      <div className="text-[10px] text-muted-foreground">{q.spot_discount_pct}% spot discount</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">₹{Number(q.final_discounted_price).toLocaleString('en-IN')}</div>
                      <div className="text-[10px] text-muted-foreground">Total All-Inclusive</div>
                    </td>

                    <td className="py-3 px-4">
                      {getStatusBadge(q.approval_status)}
                    </td>

                    <td className="py-3 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* WhatsApp Share */}
                        {q.whatsapp_share_url && (
                          <a
                            href={q.whatsapp_share_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/30 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            title="Share via WhatsApp"
                          >
                            <FaWhatsapp className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {/* Manager 1-Tap Actions if pending */}
                        {isBuilder && q.approval_status === "PENDING_MANAGER_APPROVAL" && (
                          <>
                            <button
                              onClick={() => handleApprove(q.id)}
                              disabled={actionLoading}
                              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-[11px] flex items-center gap-1 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              title="1-Tap Manager Approve"
                            >
                              <BiCheck className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => setRejectingQuoteId(q.id)}
                              disabled={actionLoading}
                              className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-medium text-[11px] flex items-center gap-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              title="Reject Quote"
                            >
                              <BiX className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE QUOTE / UNIT COST SHEET MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card text-card-foreground rounded-2xl max-w-2xl w-full p-6 shadow-soft-lg border border-border my-8">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <div className="flex items-center gap-2">
                <BiCalculator className="w-6 h-6 text-primary" />
                <h3 className="font-bold text-foreground text-lg">Unit Cost Sheet & Discount Calculator</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">✕</button>
            </div>

            <form onSubmit={handleCreateQuote} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Unit Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tower-A 702"
                    value={formData.unit_number}
                    onChange={(e) => setFormData({ ...formData, unit_number: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">BHK Type</label>
                  <select
                    value={formData.bhk_type}
                    onChange={(e) => setFormData({ ...formData, bhk_type: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="1BHK">1 BHK</option>
                    <option value="2BHK">2 BHK</option>
                    <option value="3BHK">3 BHK</option>
                    <option value="4BHK">4 BHK</option>
                    <option value="Penthouse">Penthouse</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Super Builtup (sq.ft) *</label>
                  <input
                    type="number"
                    required
                    value={formData.super_builtup_sqft}
                    onChange={(e) => setFormData({ ...formData, super_builtup_sqft: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Base Rate / sq.ft (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.base_rate_sqft}
                    onChange={(e) => setFormData({ ...formData, base_rate_sqft: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Floor Rise / sq.ft (₹)</label>
                  <input
                    type="number"
                    value={formData.floor_rise_per_sqft}
                    onChange={(e) => setFormData({ ...formData, floor_rise_per_sqft: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Car Parking (₹)</label>
                  <input
                    type="number"
                    value={formData.car_parking_charge}
                    onChange={(e) => setFormData({ ...formData, car_parking_charge: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              {/* Spot Discount Row */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-3">
                <div className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center justify-between">
                  <span>Spot Discount & Margin Negotiation</span>
                  <span className="text-[11px] font-normal text-amber-600 dark:text-amber-400">Auto-Approval Threshold: {formData.discount_threshold_pct}%</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-amber-700 dark:text-amber-300 mb-1">Discount per sq.ft (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 150"
                      value={formData.discount_per_sqft}
                      onChange={(e) => setFormData({ ...formData, discount_per_sqft: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-amber-500/40 bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-amber-700 dark:text-amber-300 mb-1">Lumpsum Festival Discount (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 50000"
                      value={formData.lumpsum_discount}
                      onChange={(e) => setFormData({ ...formData, lumpsum_discount: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-amber-500/40 bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                </div>
              </div>

              {/* Live Price Breakdown Preview */}
              <div className="p-4 bg-muted/50 border border-border rounded-xl space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Base Cost ({sqft} sqft @ ₹{baseRate}):</span>
                  <span className="font-semibold text-foreground">₹{baseCost.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Floor Rise & Infrastructure (Parking/Clubhouse):</span>
                  <span>+ ₹{(floorRise + amenities).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Govt Taxes (5% GST + 5% Stamp Duty):</span>
                  <span>+ ₹{(gst + stamp).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-rose-600 dark:text-rose-400 font-medium">
                  <span>Spot Discount ({discountPct}%):</span>
                  <span>- ₹{totalDiscount.toLocaleString('en-IN')}</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between font-bold text-sm text-foreground">
                  <span>Final Discounted Package Price:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 text-base">₹{finalPrice.toLocaleString('en-IN')}</span>
                </div>

                <div className="mt-2 pt-2 border-t border-border">
                  {isAutoApprovable ? (
                    <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5 text-xs">
                      <BiCheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Discount is within {formData.discount_threshold_pct}% threshold — Will be AUTO-APPROVED immediately.
                    </div>
                  ) : (
                    <div className="p-2 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1.5 text-xs">
                      <BiTimeFive className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      Discount ({discountPct}%) exceeds {formData.discount_threshold_pct}% — Will route to Builder Sales Manager for margin review.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-muted-foreground hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground font-bold text-xs transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {actionLoading ? "Generating..." : "Generate Cost Sheet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectingQuoteId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-soft-lg border border-border">
            <h3 className="font-bold text-foreground text-base">Reject Quote</h3>
            <p className="text-xs text-muted-foreground mt-1">Please provide the reason for margin rejection:</p>
            <form onSubmit={handleReject} className="mt-4 space-y-3">
              <textarea
                required
                rows={3}
                placeholder="e.g. Exceeds permissible holiday margin allowance..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-3 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingQuoteId(null)}
                  className="px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

