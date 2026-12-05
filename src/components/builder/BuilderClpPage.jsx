"use client";

import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { DollarSign, Calendar, CheckCircle2, Clock, FileText, Download, ArrowUpRight, PlusCircle, Loader2, Building, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { portalGet, portalPost } from "@/api/portalApi";

export default function BuilderClpPage() {
  const currencySymbol = useSelector((state) => state?.WebSetting?.data?.currency_symbol) || "";
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    grossSales: 0,
    collected: 0,
    activeBookingsCount: 0
  });

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [actionBusyId, setActionBusyId] = useState(null);
  const [paymentModalMilestone, setPaymentModalMilestone] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    payment_mode: "NEFT",
    transaction_reference: "",
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Projects
      const projRes = await portalGet("projects");
      const projList = Array.isArray(projRes) ? projRes : projRes?.data || [];
      setProjects(projList);
      if (projList.length > 0) {
        setSelectedProjectId(projList[0].id);
      }

      // 2. Fetch Booking Requests
      const bookRes = await portalGet("workspace/builder/booking-requests");
      const bookList = Array.isArray(bookRes) ? bookRes : bookRes?.data || [];
      setBookings(bookList);

      const totalVal = bookList.reduce((acc, b) => acc + (Number(b.agreement_value || b.total_price || 0)), 0);
      const collectedVal = bookList.reduce((acc, b) => acc + (Number(b.token_amount || b.collected_amount || 0)), 0);

      setStats({
        grossSales: totalVal,
        collected: collectedVal,
        activeBookingsCount: bookList.length
      });

      if (bookList.length > 0) {
        setSelectedBookingId(bookList[0].id);
        fetchScheduleForBooking(bookList[0].id);
      }
    } catch (err) {
      console.warn("Could not load booking requests for CLP", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchScheduleForBooking = async (bookingId) => {
    if (!bookingId) return;
    setLoadingSchedule(true);
    try {
      const res = await portalGet(`builder/bookings/${bookingId}/clp-schedule`);
      const list = Array.isArray(res) ? res : res?.data || [];
      setMilestones(list);
    } catch (err) {
      console.warn("Could not load CLP schedule", err);
      setMilestones([]);
    } finally {
      setLoadingSchedule(false);
    }
  };

  const handleBookingChange = (id) => {
    setSelectedBookingId(id);
    fetchScheduleForBooking(id);
  };

  const handleDemandSingleMilestone = async (milestone) => {
    if (!selectedBookingId || !milestone?.id) return;
    setActionBusyId(milestone.id);
    try {
      const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      await portalPost(
        `builder/bookings/${selectedBookingId}/schedules/${milestone.id}/demand`,
        {
          due_date: dueDate,
          notes: `Payment call notice issued for ${milestone.milestone_name || milestone.title || "milestone"}`,
        }
      );
      toast.success(`Demand notice issued for ${milestone.milestone_name || "milestone"}!`);
      fetchScheduleForBooking(selectedBookingId);
    } catch (err) {
      toast.error(err?.message || "Failed to issue demand notice.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleIssueDemandNotices = async () => {
    if (!selectedBookingId) {
      toast.error("Please select a booking to issue demand notices.");
      return;
    }
    const nextPending = milestones.find(
      (m) =>
        m.id &&
        m.status !== "PAID" &&
        m.status !== "COMPLETED" &&
        m.status !== "DEMANDED" &&
        !m.is_completed
    );
    if (!nextPending) {
      toast.error("No pending milestones left to demand for this booking.");
      return;
    }
    await handleDemandSingleMilestone(nextPending);
  };

  const handleRecordMilestonePayment = async (e) => {
    e.preventDefault();
    if (!selectedBookingId || !paymentModalMilestone?.id) return;
    setActionBusyId(paymentModalMilestone.id);
    try {
      await portalPost(
        `builder/bookings/${selectedBookingId}/schedules/${paymentModalMilestone.id}/record-payment`,
        {
          amount: parseFloat(paymentForm.amount) || 0,
          payment_mode: paymentForm.payment_mode,
          transaction_reference: paymentForm.transaction_reference || undefined,
        }
      );
      toast.success("Milestone installment payment recorded!");
      setPaymentModalMilestone(null);
      setPaymentForm({ amount: "", payment_mode: "NEFT", transaction_reference: "" });
      fetchScheduleForBooking(selectedBookingId);
      fetchInitialData();
    } catch (err) {
      toast.error(err?.message || "Failed to record milestone payment.");
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            Financial Engineering & Sales Slips
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            CLP Installment Plans & Unit Bookings Desk
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Configure Construction Linked Payment (CLP) milestones, issue automated installment call notices, generate booking confirmation slips, and track buyer disbursement clearances.
          </p>
        </div>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-card text-card-foreground border border-border rounded-2xl shadow-card">
          <span className="text-xs font-bold uppercase text-muted-foreground">Total Booked Gross Sales</span>
          <div className="text-2xl font-extrabold text-foreground mt-1">{currencySymbol}{Number(stats.grossSales).toLocaleString("en-IN")}</div>
          <p className="text-xs text-muted-foreground mt-1">{stats.activeBookingsCount} confirmed buyer unit allocations</p>
        </div>
        <div className="p-5 bg-card text-card-foreground border border-border rounded-2xl shadow-card">
          <span className="text-xs font-bold uppercase text-muted-foreground">Collected Installments</span>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{currencySymbol}{Number(stats.collected).toLocaleString("en-IN")}</div>
          <p className="text-xs text-muted-foreground mt-1">Escrow receipts against completed slabs</p>
        </div>
        <div className="p-5 bg-card text-card-foreground border border-border rounded-2xl shadow-card">
          <span className="text-xs font-bold uppercase text-muted-foreground">Active Allocations</span>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{stats.activeBookingsCount} Units</div>
          <p className="text-xs text-muted-foreground mt-1">Units on construction linked schedule</p>
        </div>
      </div>

      {/* Booking Selector Bar */}
      <div className="bg-card text-card-foreground rounded-2xl border border-border p-4 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Building className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Select Unit Booking Allocation
            </label>
            {bookings.length > 0 ? (
              <select
                value={selectedBookingId || ""}
                onChange={(e) => handleBookingChange(Number(e.target.value))}
                className="mt-1 text-sm font-bold text-foreground bg-background border border-input rounded-xl px-3 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    Booking #{b.id} - {b.customer_name || b.user?.name || "Buyer"} (Unit {b.unit_number || b.property?.title || "N/A"})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-sm text-muted-foreground font-medium">No active bookings recorded</span>
            )}
          </div>
        </div>

        <button 
          onClick={handleIssueDemandNotices}
          disabled={bookings.length === 0}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white transition shadow-sm inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FileText className="w-4 h-4" /> Issue Demand Notices
        </button>
      </div>

      {/* CLP Milestones Table */}
      <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-foreground">Construction Linked Plan (CLP) Schedule</h3>
            <p className="text-xs text-muted-foreground">Benchmark payment milestones synchronized with architect and civil engineer site certificates.</p>
          </div>
        </div>

        {loadingSchedule ? (
          <div className="py-12 flex justify-center items-center">
            <Loader2 className="w-6 h-6 animate-spin text-amber-600 dark:text-amber-400" />
          </div>
        ) : milestones.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted/60 text-muted-foreground uppercase font-semibold border-b border-border">
                <tr>
                  <th className="py-3 px-4 text-start">Stage #</th>
                  <th className="py-3 px-4 text-start">Construction Milestone</th>
                  <th className="py-3 px-4 text-start">Payment Share</th>
                  <th className="py-3 px-4 text-start">Trigger Condition</th>
                  <th className="py-3 px-4 text-start">Status</th>
                  <th className="py-3 px-4 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {milestones.map((m, idx) => {
                  const isPaid = m.status === "PAID" || m.status === "COMPLETED" || m.is_completed;
                  const isDemanded = m.status === "DEMANDED" || m.status === "PARTIALLY_PAID" || m.status === "ACTIVE";
                  return (
                    <tr key={m.id || idx} className="hover:bg-muted/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-muted-foreground">Stage {m.milestone_order || idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-foreground">{m.milestone_name || m.title || "Milestone"}</td>
                      <td className="py-3 px-4 font-mono font-bold text-foreground">
                        {m.percentage || m.share_percentage || 0}%
                        {m.amount_due ? (
                          <div className="text-[10px] text-muted-foreground font-normal">
                            {currencySymbol}{Number(m.amount_due).toLocaleString("en-IN")}
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">{m.trigger_description || m.due_trigger || "On Construction Stage Clearance"}</td>
                      <td className="py-3 px-4">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" /> Paid
                          </span>
                        ) : isDemanded ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300">
                            <Clock className="w-3 h-3" /> Demanded
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-muted text-muted-foreground">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-end">
                        {!isPaid && m.id && (
                          <div className="inline-flex items-center gap-1.5">
                            {!isDemanded && (
                              <button
                                onClick={() => handleDemandSingleMilestone(m)}
                                disabled={actionBusyId === m.id}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {actionBusyId === m.id ? "..." : "Demand"}
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setPaymentModalMilestone(m);
                                setPaymentForm({
                                  amount: String(m.amount_due || ""),
                                  payment_mode: "NEFT",
                                  transaction_reference: "",
                                });
                              }}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Record Payment
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-muted-foreground space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">No CLP milestones configured for this allocation yet.</p>
            <p className="text-xs text-muted-foreground">Installment schedules are generated automatically upon unit booking agreement execution.</p>
          </div>
        )}
      </div>

      {/* Record Milestone Payment Modal */}
      {paymentModalMilestone && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleRecordMilestonePayment}
            className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 shadow-soft-lg space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-foreground">Record Milestone Installment</h3>
              <button
                type="button"
                onClick={() => setPaymentModalMilestone(null)}
                className="text-muted-foreground hover:text-foreground text-lg font-bold rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Milestone: <strong className="text-foreground">{paymentModalMilestone.milestone_name || paymentModalMilestone.title}</strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Amount Received *</label>
              <input
                type="number"
                step="0.01"
                required
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-input bg-background text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Payment Mode</label>
              <select
                value={paymentForm.payment_mode}
                onChange={(e) => setPaymentForm({ ...paymentForm, payment_mode: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-input bg-background text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="NEFT">NEFT / RTGS</option>
                <option value="CHEQUE">Cheque / DD</option>
                <option value="UPI">UPI</option>
                <option value="HOME_LOAN_DISBURSEMENT">Bank Home Loan Disbursement</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">UTR / Cheque Reference</label>
              <input
                type="text"
                value={paymentForm.transaction_reference}
                onChange={(e) => setPaymentForm({ ...paymentForm, transaction_reference: e.target.value })}
                placeholder="e.g. UTR123456789"
                className="w-full px-3 py-2 text-xs border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalMilestone(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-border text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusyId === paymentModalMilestone.id}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {actionBusyId === paymentModalMilestone.id ? "Saving..." : "Confirm Receipt"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
