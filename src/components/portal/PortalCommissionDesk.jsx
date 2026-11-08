"use client";
import React, { useEffect, useState } from "react";
import { 
  BiDollarCircle, 
  BiCheckCircle, 
  BiTimeFive, 
  BiCheck, 
  BiSearch, 
  BiTrendingUp, 
  BiBadgeCheck,
  BiCreditCard,
  BiReceipt,
  BiPrinter
} from "react-icons/bi";
import { portalGet, portalPost, portalError } from "@/api/portalApi";

export default function PortalCommissionDesk({ role, title = "Commissions & Broker Payout Desk" }) {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [metrics, setMetrics] = useState({
    total_commission_earned: 0,
    total_commission_paid: 0,
    total_commission_pending: 0,
    count_paid: 0,
    count_pending: 0,
  });
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  // Payout Modal
  const [payoutBooking, setPayoutBooking] = useState(null);
  const [payoutForm, setPayoutForm] = useState({
    payment_mode: "NEFT",
    payment_reference: "",
    notes: "",
  });

  // Statement Modal
  const [statementData, setStatementData] = useState(null);
  const [statementLoading, setStatementLoading] = useState(false);

  const isBuilder = role === "builder" || role === "builder-team";

  const loadStatement = async (bookingId) => {
    try {
      setStatementLoading(true);
      const res = await portalGet(`workspace/${role}/bookings/${bookingId}/commission-statement`);
      setStatementData(res?.data || null);
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setStatementLoading(false);
    }
  };

  const loadCommissions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== "ALL") params.commission_status = statusFilter;
      if (searchTerm) params.search = searchTerm;
      const data = await portalGet(`workspace/${role}/commissions`, params);
      setBookings(data?.bookings?.data || []);
      if (data?.metrics) setMetrics(data.metrics);
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommissions();
  }, [role, statusFilter]);

  const handleApproveCommission = async (bookingId) => {
    if (!window.confirm("Approve this broker commission for payout?")) return;
    setActionLoading(true);
    setActionMessage(null);
    try {
      await portalPost(`workspace/${role}/bookings/${bookingId}/approve-commission`);
      setActionMessage({ type: "success", text: "Commission approved for disbursement!" });
      loadCommissions();
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordPayout = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setActionMessage(null);
    try {
      await portalPost(
        `workspace/${role}/bookings/${payoutBooking.id}/payout-commission`,
        payoutForm
      );
      setActionMessage({
        type: "success",
        text: `Payout disbursed via ${payoutForm.payment_mode}! Reference: ${payoutForm.payment_reference || "Recorded"}`
      });
      setPayoutBooking(null);
      setPayoutForm({ payment_mode: "NEFT", payment_reference: "", notes: "" });
      loadCommissions();
    } catch (err) {
      setActionMessage({ type: "error", text: portalError(err) });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "PAID":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><BiCheckCircle className="w-3.5 h-3.5" /> Disbursed</span>;
      case "APPROVED":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200"><BiBadgeCheck className="w-3.5 h-3.5" /> Approved</span>;
      case "PENDING":
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><BiTimeFive className="w-3.5 h-3.5" /> Pending Review</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <BiDollarCircle className="w-6 h-6 text-indigo-600" />
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Track Channel Partner (CP) brokerage splits, 1-tap commission approvals, and NEFT/RTGS disbursement history.
        </p>
      </div>

      {actionMessage && (
        <div className={`p-4 rounded-xl text-sm flex items-center justify-between border ${
          actionMessage.type === "success" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-rose-50 text-rose-800 border-rose-200"
        }`}>
          <span>{actionMessage.text}</span>
          <button onClick={() => setActionMessage(null)} className="font-bold text-xs">✕</button>
        </div>
      )}

      {/* KPI Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Total Brokerage Pool</div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            ₹{Number(metrics.total_commission_earned).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">{bookings.length} Attributed Bookings</div>
        </div>

        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 shadow-sm">
          <div className="text-xs text-emerald-700 font-medium">Total Disbursed (Paid)</div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700 mt-1">
            ₹{Number(metrics.total_commission_paid).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-600 mt-0.5">{metrics.count_paid} Payouts Completed</div>
        </div>

        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 shadow-sm">
          <div className="text-xs text-amber-700 font-medium">Pending Payouts</div>
          <div className="text-xl sm:text-2xl font-bold text-amber-700 mt-1">
            ₹{Number(metrics.total_commission_pending).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-amber-600 mt-0.5">{metrics.count_pending} Pending Approval / Wire</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <BiSearch className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by booking ref or applicant name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadCommissions()}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none"
          >
            <option value="ALL">All Commission Statuses</option>
            <option value="PENDING">Pending Approval</option>
            <option value="APPROVED">Approved (Ready for Wire)</option>
            <option value="PAID">Paid / Disbursed</option>
          </select>

          <button
            onClick={loadCommissions}
            className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading commissions ledger...</div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <BiDollarCircle className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-sm">No commission records found.</p>
            <p className="text-xs text-slate-400 mt-1">Commission splits appear here automatically once a booking is confirmed.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Project & Unit</th>
                  <th className="py-3 px-4">Homebuyer</th>
                  <th className="py-3 px-4">Total Consideration</th>
                  <th className="py-3 px-4">Commission %</th>
                  <th className="py-3 px-4">Brokerage Amount</th>
                  <th className="py-3 px-4">Payout Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{b.booking_reference}</div>
                      <div className="text-[10px] text-slate-400">{b.booking_date || "Confirmed"}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{b.project?.title || "Project"}</div>
                      <div className="text-[11px] text-indigo-600 font-semibold">{b.unit?.unit_number || "Selected Unit"}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{b.applicant_name || b.customer?.name}</div>
                      <div className="text-[10px] text-slate-400">{b.applicant_phone || "—"}</div>
                    </td>

                    <td className="py-3 px-4 font-semibold text-slate-900">
                      ₹{Number(b.total_sale_consideration).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {b.broker_commission_percentage || "2.0"}%
                    </td>

                    <td className="py-3 px-4 font-bold text-emerald-700 text-sm">
                      ₹{Number(b.broker_commission_amount || (b.total_sale_consideration * 0.02)).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4">
                      {getStatusBadge(b.broker_commission_status || "PENDING")}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Statement Action */}
                        <button
                          onClick={() => loadStatement(b.id)}
                          disabled={statementLoading}
                          className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] flex items-center gap-1 shadow-sm transition"
                        >
                          <BiReceipt className="w-3.5 h-3.5 text-indigo-600" /> Statement
                        </button>

                        {/* Builder Approve Commission */}
                        {isBuilder && (b.broker_commission_status === "PENDING" || !b.broker_commission_status) && (
                          <button
                            onClick={() => handleApproveCommission(b.id)}
                            disabled={actionLoading}
                            className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] flex items-center gap-1 shadow-sm transition"
                          >
                            <BiCheck className="w-3.5 h-3.5" /> Approve Payout
                          </button>
                        )}

                        {/* Builder Record Wire Disbursed */}
                        {isBuilder && b.broker_commission_status === "APPROVED" && (
                          <button
                            onClick={() => {
                              setPayoutBooking(b);
                              setPayoutForm({ payment_mode: "NEFT", payment_reference: "", notes: "" });
                            }}
                            className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center gap-1 shadow-sm transition"
                          >
                            <BiCreditCard className="w-3.5 h-3.5" /> Disburse Wire
                          </button>
                        )}

                        {/* If Paid, show status text */}
                        {b.broker_commission_status === "PAID" && (
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                            Disbursed
                          </span>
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

      {/* DISBURSE PAYOUT MODAL */}
      {payoutBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-base">Disburse Brokerage Payout</h3>
            <p className="text-xs text-slate-500 mt-1">
              Booking #{payoutBooking.booking_reference} • Amount: ₹{Number(payoutBooking.broker_commission_amount || (payoutBooking.total_sale_consideration * 0.02)).toLocaleString('en-IN')}
            </p>
            <form onSubmit={handleRecordPayout} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Disbursement Mode *</label>
                <select
                  value={payoutForm.payment_mode}
                  onChange={(e) => setPayoutForm({ ...payoutForm, payment_mode: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="NEFT">NEFT Direct Bank Transfer</option>
                  <option value="RTGS">RTGS High-Value Transfer</option>
                  <option value="CHEQUE">Bank Cheque</option>
                  <option value="UPI">Corporate UPI</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Reference / UTR Number</label>
                <input
                  type="text"
                  placeholder="e.g. UTR-ICICI-2026-991823"
                  value={payoutForm.payment_reference}
                  onChange={(e) => setPayoutForm({ ...payoutForm, payment_reference: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payout Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Cleared after agreement registration"
                  value={payoutForm.notes}
                  onChange={(e) => setPayoutForm({ ...payoutForm, notes: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayoutBooking(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition"
                >
                  {actionLoading ? "Recording..." : "Confirm Wire Disbursed"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COMMISSION & TDS BREAKDOWN STATEMENT MODAL */}
      {statementData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200">
            {/* Statement Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                  Brokerage & TDS Statement
                </span>
                <h3 className="font-bold text-slate-900 text-lg mt-1">
                  {statementData.statement_number}
                </h3>
                <p className="text-xs text-slate-400">
                  Booking #{statementData.booking_reference} • Generated on {new Date(statementData.generated_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                </p>
              </div>
              <button
                onClick={() => setStatementData(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                ✕
              </button>
            </div>

            {/* Stakeholder Details */}
            <div className="grid grid-cols-2 gap-3 py-4 text-xs border-b border-slate-100">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Property & Customer</span>
                <div className="font-bold text-slate-800">{statementData.project_title}</div>
                <div className="text-indigo-600 font-semibold text-[11px]">Unit: {statementData.unit_number}</div>
                <div className="text-slate-600 mt-1">Buyer: {statementData.applicant_name}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Broker & Agency</span>
                <div className="font-bold text-slate-800">{statementData.broker_name}</div>
                <div className="text-slate-500 text-[11px]">{statementData.agency_name}</div>
                <div className="mt-1">{getStatusBadge(statementData.commission_status)}</div>
              </div>
            </div>

            {/* Ledger Math Breakdown */}
            <div className="py-4 space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-600 py-1">
                <span>Total Agreement Consideration:</span>
                <span className="font-semibold text-slate-900">
                  ₹{Number(statementData.total_sale_consideration).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-slate-600 py-1">
                <span>Gross Brokerage ({statementData.commission_rate_pct}%):</span>
                <span className="font-bold text-indigo-700">
                  ₹{Number(statementData.gross_commission_amount).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-rose-600 py-1 bg-rose-50/50 px-2 rounded-lg">
                <span className="flex items-center gap-1">
                  Less: Statutory TDS ({statementData.statutory_tds_pct}% Sec 194H):
                </span>
                <span className="font-bold">
                  - ₹{Number(statementData.statutory_tds_amount).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-emerald-800 font-bold py-2 border-t border-slate-200 text-sm">
                <span>Net Payable to Channel Partner:</span>
                <span className="text-base text-emerald-700">
                  ₹{Number(statementData.net_payable_amount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* 70 / 30 Agency Split */}
            <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs mt-1">
              <div className="font-bold text-indigo-950 mb-2 flex items-center justify-between">
                <span>Co-Broker Split Allocation</span>
                <span className="text-[10px] font-semibold text-indigo-600">Standard 70/30 Split</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-lg bg-white border border-indigo-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Channel Agency Firm ({statementData.agency_split_pct}%)</span>
                  <div className="font-bold text-slate-800 text-sm mt-0.5">
                    ₹{Number(statementData.agency_share_amount).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-white border border-indigo-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Closing Agent ({statementData.agent_split_pct}%)</span>
                  <div className="font-bold text-slate-800 text-sm mt-0.5">
                    ₹{Number(statementData.agent_share_amount).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center mt-6 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 border border-slate-200 rounded-lg inline-flex items-center gap-1.5 transition font-semibold"
              >
                <BiPrinter className="w-4 h-4 text-slate-500" /> Print Statement
              </button>
              <button
                type="button"
                onClick={() => setStatementData(null)}
                className="px-4 py-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

