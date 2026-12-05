"use client";
import React, { useEffect, useState } from "react";
import { 
  BiCreditCard, 
  BiCheckCircle, 
  BiTimeFive, 
  BiReceipt, 
  BiSend, 
  BiSearch, 
  BiFile, 
  BiChevronRight,
  BiPlus,
  BiCheck,
  BiX
} from "react-icons/bi";
import { portalGet, portalPost, portalError } from "@/api/portalApi";

export default function PortalCollectionDesk({ role, title = "Collections & Payment Milestone Demands" }) {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [metrics, setMetrics] = useState({
    total_billed: 0,
    total_collected: 0,
    total_outstanding: 0,
    collection_rate: 0,
    count_paid: 0,
    count_pending: 0,
  });
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  // Selected Booking Schedules Modal
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [schedulesLoading, setSchedulesLoading] = useState(false);

  // Issue Demand Modal
  const [demandingSchedule, setDemandingSchedule] = useState(null);
  const [demandDueDate, setDemandDueDate] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().split("T")[0]
  );

  // Record Payment Modal
  const [payingSchedule, setPayingSchedule] = useState(null);
  const [payFormData, setPayFormData] = useState({
    amount: "",
    payment_mode: "NEFT",
    transaction_reference: "",
    notes: "",
  });

  const isBuilder = role === "builder" || role === "builder-team";

  const loadCollections = async () => {
    try {
      setLoading(true);
      const params = {};
      if (paymentStatusFilter !== "ALL") params.payment_status = paymentStatusFilter;
      if (searchTerm) params.search = searchTerm;
      const data = await portalGet(`workspace/${role}/collections`, params);
      setBookings(data?.bookings?.data || []);
      if (data?.metrics) setMetrics(data.metrics);
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCollections();
  }, [role, paymentStatusFilter]);

  const openSchedulesModal = async (booking) => {
    setSelectedBooking(booking);
    setSchedulesLoading(true);
    try {
      const data = await portalGet(`workspace/${role}/bookings/${booking.id}/schedules`);
      setSchedules(data?.schedules || []);
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setSchedulesLoading(false);
    }
  };

  const handleIssueDemand = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setActionMessage(null);
    try {
      await portalPost(`workspace/${role}/schedules/${demandingSchedule.id}/demand`, {
        due_date: demandDueDate,
      });
      setActionMessage({
        type: "success",
        text: `Demand letter issued for ${demandingSchedule.milestone_name}! Due by ${demandDueDate}.`
      });
      setDemandingSchedule(null);
      // Reload schedules
      if (selectedBooking) openSchedulesModal(selectedBooking);
      loadCollections();
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setActionMessage(null);
    try {
      const res = await portalPost(
        `workspace/${role}/schedules/${payingSchedule.id}/record-payment`,
        payFormData
      );
      setActionMessage({
        type: "success",
        text: `Payment of ₹${Number(payFormData.amount).toLocaleString('en-IN')} recorded! Receipt generated.`
      });
      setPayingSchedule(null);
      setPayFormData({ amount: "", payment_mode: "NEFT", transaction_reference: "", notes: "" });
      // Reload schedules
      if (selectedBooking) openSchedulesModal(selectedBooking);
      loadCollections();
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "PAID":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"><BiCheckCircle className="w-3.5 h-3.5" /> Fully Paid</span>;
      case "PARTIAL":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30"><BiTimeFive className="w-3.5 h-3.5" /> Partial Paid</span>;
      case "DEMANDED":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"><BiSend className="w-3.5 h-3.5" /> Demanded</span>;
      case "OVERDUE":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30"><BiX className="w-3.5 h-3.5" /> Overdue</span>;
      case "PENDING":
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground"><BiTimeFive className="w-3.5 h-3.5" /> Pending</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
          <BiCreditCard className="w-6 h-6 text-primary" />
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Monitor Construction-Linked Payment (CLP) schedules, issue milestone demand letters, and generate official receipts.
        </p>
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
        <div className="p-4 rounded-2xl border border-border bg-card shadow-card">
          <div className="text-xs text-muted-foreground font-medium">Total CLP Billed</div>
          <div className="text-xl sm:text-2xl font-bold text-foreground mt-1">
            ₹{(metrics.total_billed / 10000000).toFixed(2)} Cr
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">₹{Number(metrics.total_billed).toLocaleString('en-IN')}</div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 shadow-card">
          <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">Total Collected</div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
            ₹{(metrics.total_collected / 10000000).toFixed(2)} Cr
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">{metrics.collection_rate}% Realized</div>
        </div>

        <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 shadow-card">
          <div className="text-xs text-amber-700 dark:text-amber-300 font-medium">Outstanding Balances</div>
          <div className="text-xl sm:text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">
            ₹{(metrics.total_outstanding / 10000000).toFixed(2)} Cr
          </div>
          <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">{metrics.count_pending} Bookings pending</div>
        </div>

        <div className="p-4 rounded-2xl border border-primary/30 bg-primary/10 shadow-card">
          <div className="text-xs text-primary font-medium">Fully Paid Homes</div>
          <div className="text-xl sm:text-2xl font-bold text-primary mt-1">{metrics.count_paid}</div>
          <div className="text-[11px] text-primary/80 mt-0.5">Possession Cleared</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 bg-card rounded-2xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card">
        <div className="relative flex-1 max-w-md">
          <BiSearch className="w-4 h-4 absolute start-3 top-3 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by booking ref, applicant name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadCollections()}
            className="w-full ps-9 pe-4 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PARTIAL">Partial Paid</option>
            <option value="PAID">Fully Paid</option>
          </select>

          <button
            onClick={loadCollections}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-muted hover:bg-muted/80 text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Bookings Collection Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground text-sm">Loading bookings and financial ledgers...</div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <BiReceipt className="w-10 h-10 mx-auto text-muted-foreground/50 mb-2" />
            <p className="font-semibold text-sm text-foreground">No bookings recorded yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Bookings approved from booking desk will appear here with CLP demand milestones.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                <tr>
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Homebuyer</th>
                  <th className="py-3 px-4">Project & Unit</th>
                  <th className="py-3 px-4">Total Consideration</th>
                  <th className="py-3 px-4">Paid Amount</th>
                  <th className="py-3 px-4">Outstanding Balance</th>
                  <th className="py-3 px-4">Payment Status</th>
                  <th className="py-3 px-4 text-end">CLP Ledger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-foreground">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/40 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-foreground">{b.booking_reference}</div>
                      <div className="text-[10px] text-muted-foreground">{b.booking_date || "Confirmed"}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">{b.applicant_name || b.customer?.name || "Buyer"}</div>
                      <div className="text-[10px] text-muted-foreground">{b.applicant_phone || b.customer?.mobile || "—"}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-foreground">{b.project?.title || "Residential Project"}</div>
                      <div className="text-[11px] text-primary font-semibold">{b.unit?.unit_number || "Selected Unit"}</div>
                    </td>

                    <td className="py-3 px-4 font-semibold text-foreground">
                      ₹{Number(b.total_sale_consideration).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{Number(b.total_amount_paid).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 font-bold text-amber-600 dark:text-amber-400">
                      ₹{Number(b.balance_amount).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4">
                      {getStatusBadge(b.payment_status)}
                    </td>

                    <td className="py-3 px-4 text-end">
                      <button
                        onClick={() => openSchedulesModal(b)}
                        className="px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-semibold text-xs transition inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Milestones & Demands <BiChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CLP MILESTONES & DEMAND MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card text-card-foreground rounded-2xl max-w-4xl w-full p-6 shadow-soft-lg border border-border my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 uppercase">
                  CLP Payment Ledger
                </span>
                <h3 className="text-lg font-bold text-foreground mt-1">
                  Booking #{selectedBooking.booking_reference} • {selectedBooking.applicant_name}
                </h3>
              </div>
              <button onClick={() => setSelectedBooking(null)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">✕</button>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-3 gap-3 my-4 p-3 bg-muted/50 rounded-xl border border-border text-xs">
              <div>
                <div className="text-muted-foreground">Total Consideration:</div>
                <div className="font-bold text-foreground text-sm">₹{Number(selectedBooking.total_sale_consideration).toLocaleString('en-IN')}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Amount Paid:</div>
                <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">₹{Number(selectedBooking.total_amount_paid).toLocaleString('en-IN')}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Remaining Balance:</div>
                <div className="font-bold text-amber-600 dark:text-amber-400 text-sm">₹{Number(selectedBooking.balance_amount).toLocaleString('en-IN')}</div>
              </div>
            </div>

            {/* Schedules Table */}
            <div className="border border-border rounded-xl overflow-hidden mt-4">
              <table className="w-full text-start text-xs">
                <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Milestone Stage</th>
                    <th className="py-2.5 px-3">Share</th>
                    <th className="py-2.5 px-3">Total Demand</th>
                    <th className="py-2.5 px-3">Paid</th>
                    <th className="py-2.5 px-3">Due Date</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-foreground">
                  {schedules.map((s, idx) => (
                    <tr key={s.id} className="hover:bg-muted/40 transition">
                      <td className="py-2.5 px-3 text-muted-foreground font-semibold">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-semibold text-foreground">{s.milestone_name}</td>
                      <td className="py-2.5 px-3 text-muted-foreground">{s.percentage}%</td>
                      <td className="py-2.5 px-3 font-bold text-foreground">₹{Number(s.total_demand).toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">₹{Number(s.amount_paid).toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-3 text-muted-foreground">{s.due_date || "—"}</td>
                      <td className="py-2.5 px-3">{getStatusBadge(s.payment_status)}</td>
                      <td className="py-2.5 px-3 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Issue Demand Button (If pending) */}
                          {isBuilder && s.payment_status === "PENDING" && (
                            <button
                              onClick={() => setDemandingSchedule(s)}
                              className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-medium text-[11px] transition flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <BiSend className="w-3 h-3" /> Issue Demand
                            </button>
                          )}

                          {/* Record Payment Button (If Demanded or Partial) */}
                          {isBuilder && (s.payment_status === "DEMANDED" || s.payment_status === "PARTIAL") && (
                            <button
                              onClick={() => {
                                setPayingSchedule(s);
                                setPayFormData({
                                  amount: s.total_demand - s.amount_paid,
                                  payment_mode: "NEFT",
                                  transaction_reference: "",
                                  notes: "",
                                });
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              + Collect Payment
                            </button>
                          )}

                          {/* Receipt Badge if paid */}
                          {s.payment_status === "PAID" && s.receipt_number && (
                            <span className="text-[10px] text-muted-foreground font-medium px-2 py-0.5 rounded bg-muted">
                              Receipt #{s.receipt_number}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 pt-3 border-t border-border flex justify-end">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-semibold text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ISSUE DEMAND MODAL */}
      {demandingSchedule && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-soft-lg border border-border">
            <h3 className="font-bold text-foreground text-base">Issue Payment Demand Letter</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Milestone: <strong>{demandingSchedule.milestone_name}</strong> • Demand: ₹{Number(demandingSchedule.total_demand).toLocaleString('en-IN')}
            </p>
            <form onSubmit={handleIssueDemand} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Payment Due Date *</label>
                <input
                  type="date"
                  required
                  value={demandDueDate}
                  onChange={(e) => setDemandDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDemandingSchedule(null)}
                  className="px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {actionLoading ? "Issuing..." : "Send Demand Letter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {payingSchedule && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-soft-lg border border-border">
            <h3 className="font-bold text-foreground text-base">Record Customer Payment</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Milestone: <strong>{payingSchedule.milestone_name}</strong> • Remaining Due: ₹{Number(payingSchedule.total_demand - payingSchedule.amount_paid).toLocaleString('en-IN')}
            </p>
            <form onSubmit={handleRecordPayment} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Amount Paid (₹) *</label>
                <input
                  type="number"
                  required
                  value={payFormData.amount}
                  onChange={(e) => setPayFormData({ ...payFormData, amount: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Payment Mode *</label>
                <select
                  value={payFormData.payment_mode}
                  onChange={(e) => setPayFormData({ ...payFormData, payment_mode: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="NEFT">NEFT / RTGS</option>
                  <option value="BANK_TRANSFER">Direct Bank Transfer</option>
                  <option value="CHEQUE">Bank Cheque</option>
                  <option value="UPI">UPI / QR Code</option>
                  <option value="ONLINE">Online Gateway</option>
                  <option value="CASH">Cash Deposit</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Transaction Ref / Cheque No.</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC-NEFT-8849201"
                  value={payFormData.transaction_reference}
                  onChange={(e) => setPayFormData({ ...payFormData, transaction_reference: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingSchedule(null)}
                  className="px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {actionLoading ? "Recording..." : "Confirm & Issue Receipt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

