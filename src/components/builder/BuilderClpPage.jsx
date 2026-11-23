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
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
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
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Total Booked Gross Sales</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{currencySymbol}{Number(stats.grossSales).toLocaleString("en-IN")}</div>
          <p className="text-xs text-slate-500 mt-1">{stats.activeBookingsCount} confirmed buyer unit allocations</p>
        </div>
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Collected Installments</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{currencySymbol}{Number(stats.collected).toLocaleString("en-IN")}</div>
          <p className="text-xs text-slate-500 mt-1">Escrow receipts against completed slabs</p>
        </div>
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Active Allocations</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{stats.activeBookingsCount} Units</div>
          <p className="text-xs text-slate-500 mt-1">Units on construction linked schedule</p>
        </div>
      </div>

      {/* Booking Selector Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Building className="w-5 h-5 text-amber-600" />
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Select Unit Booking Allocation
            </label>
            {bookings.length > 0 ? (
              <select
                value={selectedBookingId || ""}
                onChange={(e) => handleBookingChange(Number(e.target.value))}
                className="mt-1 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    Booking #{b.id} - {b.customer_name || b.user?.name || "Buyer"} (Unit {b.unit_number || b.property?.title || "N/A"})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-sm text-slate-500 font-medium">No active bookings recorded</span>
            )}
          </div>
        </div>

        <button 
          onClick={handleIssueDemandNotices}
          disabled={bookings.length === 0}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white transition shadow-sm inline-flex items-center gap-1.5"
        >
          <FileText className="w-4 h-4" /> Issue Demand Notices
        </button>
      </div>

      {/* CLP Milestones Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Construction Linked Plan (CLP) Schedule</h3>
            <p className="text-xs text-slate-500">Benchmark payment milestones synchronized with architect and civil engineer site certificates.</p>
          </div>
        </div>

        {loadingSchedule ? (
          <div className="py-12 flex justify-center items-center">
            <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
          </div>
        ) : milestones.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b">
                <tr>
                  <th className="py-3 px-4">Stage #</th>
                  <th className="py-3 px-4">Construction Milestone</th>
                  <th className="py-3 px-4">Payment Share</th>
                  <th className="py-3 px-4">Trigger Condition</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {milestones.map((m, idx) => {
                  const isPaid = m.status === "PAID" || m.status === "COMPLETED" || m.is_completed;
                  const isDemanded = m.status === "DEMANDED" || m.status === "PARTIALLY_PAID" || m.status === "ACTIVE";
                  return (
                    <tr key={m.id || idx}>
                      <td className="py-3 px-4 font-mono">Stage {m.milestone_order || idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{m.milestone_name || m.title || "Milestone"}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">
                        {m.percentage || m.share_percentage || 0}%
                        {m.amount_due ? (
                          <div className="text-[10px] text-slate-500 font-normal">
                            {currencySymbol}{Number(m.amount_due).toLocaleString("en-IN")}
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 text-slate-500">{m.trigger_description || m.due_trigger || "On Construction Stage Clearance"}</td>
                      <td className="py-3 px-4">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3 h-3" /> Paid
                          </span>
                        ) : isDemanded ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            <Clock className="w-3 h-3" /> Demanded
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {!isPaid && m.id && (
                          <div className="inline-flex items-center gap-1.5">
                            {!isDemanded && (
                              <button
                                onClick={() => handleDemandSingleMilestone(m)}
                                disabled={actionBusyId === m.id}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 disabled:opacity-50"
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
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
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
          <div className="py-12 text-center text-slate-500 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-slate-400" />
            <p className="text-sm font-medium">No CLP milestones configured for this allocation yet.</p>
            <p className="text-xs text-slate-400">Installment schedules are generated automatically upon unit booking agreement execution.</p>
          </div>
        )}
      </div>

      {/* Record Milestone Payment Modal */}
      {paymentModalMilestone && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleRecordMilestonePayment}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="text-base font-bold text-slate-900">Record Milestone Installment</h3>
              <button
                type="button"
                onClick={() => setPaymentModalMilestone(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Milestone: <strong className="text-slate-900">{paymentModalMilestone.milestone_name || paymentModalMilestone.title}</strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount Received *</label>
              <input
                type="number"
                step="0.01"
                required
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Mode</label>
              <select
                value={paymentForm.payment_mode}
                onChange={(e) => setPaymentForm({ ...paymentForm, payment_mode: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              >
                <option value="NEFT">NEFT / RTGS</option>
                <option value="CHEQUE">Cheque / DD</option>
                <option value="UPI">UPI</option>
                <option value="HOME_LOAN_DISBURSEMENT">Bank Home Loan Disbursement</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">UTR / Cheque Reference</label>
              <input
                type="text"
                value={paymentForm.transaction_reference}
                onChange={(e) => setPaymentForm({ ...paymentForm, transaction_reference: e.target.value })}
                placeholder="e.g. UTR123456789"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl font-mono"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalMilestone(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusyId === paymentModalMilestone.id}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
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
