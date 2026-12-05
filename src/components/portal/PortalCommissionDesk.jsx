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
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"><BiCheckCircle className="w-3.5 h-3.5" /> Disbursed</span>;
      case "APPROVED":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30"><BiBadgeCheck className="w-3.5 h-3.5" /> Approved</span>;
      case "PENDING":
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"><BiTimeFive className="w-3.5 h-3.5" /> Pending Review</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
          <BiDollarCircle className="w-6 h-6 text-primary" />
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Track Channel Partner (CP) brokerage splits, 1-tap commission approvals, and NEFT/RTGS disbursement history.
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl border border-border bg-card shadow-card">
          <div className="text-xs text-muted-foreground font-medium">Total Brokerage Pool</div>
          <div className="text-xl sm:text-2xl font-bold text-foreground mt-1">
            ₹{Number(metrics.total_commission_earned).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">{bookings.length} Attributed Bookings</div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 shadow-card">
          <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">Total Disbursed (Paid)</div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
            ₹{Number(metrics.total_commission_paid).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">{metrics.count_paid} Payouts Completed</div>
        </div>

        <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 shadow-card">
          <div className="text-xs text-amber-700 dark:text-amber-300 font-medium">Pending Payouts</div>
          <div className="text-xl sm:text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">
            ₹{Number(metrics.total_commission_pending).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">{metrics.count_pending} Pending Approval / Wire</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 bg-card rounded-2xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card">
        <div className="relative flex-1 max-w-md">
          <BiSearch className="w-4 h-4 absolute start-3 top-3 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by booking ref or applicant name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadCommissions()}
            className="w-full ps-9 pe-4 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="ALL">All Commission Statuses</option>
            <option value="PENDING">Pending Approval</option>
            <option value="APPROVED">Approved (Ready for Wire)</option>
            <option value="PAID">Paid / Disbursed</option>
          </select>

          <button
            onClick={loadCommissions}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-muted hover:bg-muted/80 text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground text-sm">Loading commissions ledger...</div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <BiDollarCircle className="w-10 h-10 mx-auto text-muted-foreground/50 mb-2" />
            <p className="font-semibold text-sm text-foreground">No commission records found.</p>
            <p className="text-xs text-muted-foreground mt-1">Commission splits appear here automatically once a booking is confirmed.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted/60 text-muted-foreground font-semibold border-b border-border">
                <tr>
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Project & Unit</th>
                  <th className="py-3 px-4">Homebuyer</th>
                  <th className="py-3 px-4">Total Consideration</th>
                  <th className="py-3 px-4">Commission %</th>
                  <th className="py-3 px-4">Brokerage Amount</th>
                  <th className="py-3 px-4">Payout Status</th>
                  <th className="py-3 px-4 text-end">Actions</th>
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
                      <div className="font-semibold text-foreground">{b.project?.title || "Project"}</div>
                      <div className="text-[11px] text-primary font-semibold">{b.unit?.unit_number || "Selected Unit"}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-foreground">{b.applicant_name || b.customer?.name}</div>
                      <div className="text-[10px] text-muted-foreground">{b.applicant_phone || "—"}</div>
                    </td>

                    <td className="py-3 px-4 font-semibold text-foreground">
                      ₹{Number(b.total_sale_consideration).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 font-semibold text-muted-foreground">
                      {b.broker_commission_percentage || "2.0"}%
                    </td>

                    <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      ₹{Number(b.broker_commission_amount || (b.total_sale_consideration * 0.02)).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4">
                      {getStatusBadge(b.broker_commission_status || "PENDING")}
                    </td>

                    <td className="py-3 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Statement Action */}
                        <button
                          onClick={() => loadStatement(b.id)}
                          disabled={statementLoading}
                          className="px-2.5 py-1 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-semibold text-[11px] flex items-center gap-1 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <BiReceipt className="w-3.5 h-3.5 text-primary" /> Statement
                        </button>

                        {/* Builder Approve Commission */}
                        {isBuilder && (b.broker_commission_status === "PENDING" || !b.broker_commission_status) && (
                          <button
                            onClick={() => handleApproveCommission(b.id)}
                            disabled={actionLoading}
                            className="px-2.5 py-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] flex items-center gap-1 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                            className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center gap-1 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <BiCreditCard className="w-3.5 h-3.5" /> Disburse Wire
                          </button>
                        )}

                        {/* If Paid, show status text */}
                        {b.broker_commission_status === "PAID" && (
                          <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-xl border border-emerald-500/30">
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-soft-lg border border-border">
            <h3 className="font-bold text-foreground text-base">Disburse Brokerage Payout</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Booking #{payoutBooking.booking_reference} • Amount: ₹{Number(payoutBooking.broker_commission_amount || (payoutBooking.total_sale_consideration * 0.02)).toLocaleString('en-IN')}
            </p>
            <form onSubmit={handleRecordPayout} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Disbursement Mode *</label>
                <select
                  value={payoutForm.payment_mode}
                  onChange={(e) => setPayoutForm({ ...payoutForm, payment_mode: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="NEFT">NEFT Direct Bank Transfer</option>
                  <option value="RTGS">RTGS High-Value Transfer</option>
                  <option value="CHEQUE">Bank Cheque</option>
                  <option value="UPI">Corporate UPI</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Bank Reference / UTR Number</label>
                <input
                  type="text"
                  placeholder="e.g. UTR-ICICI-2026-991823"
                  value={payoutForm.payment_reference}
                  onChange={(e) => setPayoutForm({ ...payoutForm, payment_reference: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Payout Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Cleared after agreement registration"
                  value={payoutForm.notes}
                  onChange={(e) => setPayoutForm({ ...payoutForm, notes: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayoutBooking(null)}
                  className="px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card text-card-foreground rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-soft-lg border border-border">
            {/* Statement Header */}
            <div className="flex items-start justify-between pb-4 border-b border-border">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                  Brokerage & TDS Statement
                </span>
                <h3 className="font-bold text-foreground text-lg mt-1">
                  {statementData.statement_number}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Booking #{statementData.booking_reference} • Generated on {new Date(statementData.generated_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                </p>
              </div>
              <button
                onClick={() => setStatementData(null)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                ✕
              </button>
            </div>

            {/* Stakeholder Details */}
            <div className="grid grid-cols-2 gap-3 py-4 text-xs border-b border-border">
              <div className="p-3 rounded-xl bg-muted/40 border border-border">
                <span className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Property & Customer</span>
                <div className="font-bold text-foreground">{statementData.project_title}</div>
                <div className="text-primary font-semibold text-[11px]">Unit: {statementData.unit_number}</div>
                <div className="text-muted-foreground mt-1">Buyer: {statementData.applicant_name}</div>
              </div>

              <div className="p-3 rounded-xl bg-muted/40 border border-border">
                <span className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Broker & Agency</span>
                <div className="font-bold text-foreground">{statementData.broker_name}</div>
                <div className="text-muted-foreground text-[11px]">{statementData.agency_name}</div>
                <div className="mt-1">{getStatusBadge(statementData.commission_status)}</div>
              </div>
            </div>

            {/* Ledger Math Breakdown */}
            <div className="py-4 space-y-2 text-xs">
              <div className="flex justify-between items-center text-muted-foreground py-1">
                <span>Total Agreement Consideration:</span>
                <span className="font-semibold text-foreground">
                  ₹{Number(statementData.total_sale_consideration).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-muted-foreground py-1">
                <span>Gross Brokerage ({statementData.commission_rate_pct}%):</span>
                <span className="font-bold text-primary">
                  ₹{Number(statementData.gross_commission_amount).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-rose-700 dark:text-rose-300 py-1 bg-rose-500/10 px-2.5 rounded-xl border border-rose-500/20">
                <span className="flex items-center gap-1">
                  Less: Statutory TDS ({statementData.statutory_tds_pct}% Sec 194H):
                </span>
                <span className="font-bold">
                  - ₹{Number(statementData.statutory_tds_amount).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-foreground font-bold py-2 border-t border-border text-sm">
                <span>Net Payable to Channel Partner:</span>
                <span className="text-base text-emerald-600 dark:text-emerald-400">
                  ₹{Number(statementData.net_payable_amount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* 70 / 30 Agency Split */}
            <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 text-xs mt-1">
              <div className="font-bold text-foreground mb-2 flex items-center justify-between">
                <span>Co-Broker Split Allocation</span>
                <span className="text-[10px] font-semibold text-primary">Standard 70/30 Split</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-card border border-border">
                  <span className="text-[10px] text-muted-foreground block font-semibold">Channel Agency Firm ({statementData.agency_split_pct}%)</span>
                  <div className="font-bold text-foreground text-sm mt-0.5">
                    ₹{Number(statementData.agency_share_amount).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-card border border-border">
                  <span className="text-[10px] text-muted-foreground block font-semibold">Closing Agent ({statementData.agent_split_pct}%)</span>
                  <div className="font-bold text-foreground text-sm mt-0.5">
                    ₹{Number(statementData.agent_share_amount).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center mt-6 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-2 text-xs text-foreground hover:bg-muted border border-border rounded-xl inline-flex items-center gap-1.5 transition font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <BiPrinter className="w-4 h-4 text-muted-foreground" /> Print Statement
              </button>
              <button
                type="button"
                onClick={() => setStatementData(null)}
                className="px-4 py-2 text-xs bg-primary hover:opacity-95 text-primary-foreground font-semibold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

