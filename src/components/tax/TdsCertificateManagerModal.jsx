import React, { useState, useEffect } from 'react';
import { store } from '@/redux/store';

export default function TdsCertificateManagerModal({ isOpen, onClose, bookingId = 1, isBuilderStaff = false }) {
  const [loading, setLoading] = useState(false);
  const [ledger, setLedger] = useState({
    total_installments: 0,
    total_builder_payable: 0,
    total_tds_deductible: 0,
    verified_tds_credited: 0,
    pending_tds_amount: 0,
    is_fully_reconciled: false,
    milestones: [],
  });
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [uploadData, setUploadData] = useState({
    form_26qb_ack_number: '',
    challan_date: '',
    certificate_pdf_url: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (isOpen && bookingId) {
      loadLedger();
    }
  }, [isOpen, bookingId]);

  const loadLedger = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/tax/bookings/${bookingId}/tds-ledger`);
      const json = await res.json();
      if (!json.error) {
        setLedger(json.ledger);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = store.getState()?.User?.jwtToken;
      const res = await fetch('/api/v1/tax/form-16b', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          certificate_id: selectedMilestone.id,
          buyer_id: selectedMilestone.buyer_id,
          ...uploadData,
        }),
      });
      const json = await res.json();
      if (!json.error) {
        setFeedback('Form 16B certificate submitted! Builder Finance will verify and credit your TDS.');
        setSelectedMilestone(null);
        loadLedger();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBuilderVerify = async (milestoneId, isApproved) => {
    try {
      const token = store.getState()?.User?.jwtToken;
      const res = await fetch('/api/v1/tax/verify-tds', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          certificate_id: milestoneId,
          verified_by_user_id: 1,
          is_approved: isApproved,
        }),
      });
      const json = await res.json();
      if (!json.error) {
        setFeedback(isApproved ? 'TDS credit verified and reconciled!' : 'TDS submission rejected.');
        loadLedger();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-card border border-border w-full max-w-4xl rounded-2xl shadow-card overflow-hidden text-card-foreground animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-border flex justify-between items-center bg-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning-soft border border-warning/30 flex items-center justify-center text-warning text-xl font-bold">
              📑
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">Section 194-IA (1% TDS) Tracker & Form 16B Reconciler</h2>
              <p className="text-xs text-muted-foreground">Mandatory 1% TDS on property purchase ≥ ₹50 Lakhs (99% Builder + 1% Form 26QB TDS)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-muted-foreground hover:text-foreground hover:bg-muted p-2 rounded-xl text-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {/* Financial Stat Bar */}
        <div className="px-6 py-4 bg-muted/30 border-b border-border grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-card rounded-xl border border-border">
            <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Total Installments</span>
            <span className="text-sm font-bold text-foreground">₹{ledger.total_installments.toLocaleString('en-IN')}</span>
          </div>
          <div className="p-3 bg-card rounded-xl border border-border">
            <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Payable to Builder (99%)</span>
            <span className="text-sm font-bold text-primary">₹{ledger.total_builder_payable.toLocaleString('en-IN')}</span>
          </div>
          <div className="p-3 bg-card rounded-xl border border-border">
            <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Total TDS (1%)</span>
            <span className="text-sm font-bold text-warning">₹{ledger.total_tds_deductible.toLocaleString('en-IN')}</span>
          </div>
          <div className="p-3 bg-card rounded-xl border border-border">
            <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Reconciled TDS</span>
            <span className={`text-sm font-bold ${ledger.is_fully_reconciled ? 'text-success' : 'text-muted-foreground'}`}>
              ₹{ledger.verified_tds_credited.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Feedback message */}
        {feedback && (
          <div className="mx-6 mt-4 p-3 bg-success-soft border border-success/30 rounded-xl text-success text-xs flex items-center gap-2">
            <span>✓</span> {feedback}
          </div>
        )}

        {/* Table of Milestones */}
        <div className="p-6 max-h-[50vh] overflow-y-auto">
          {loading ? (
            <div className="text-center py-10 text-muted-foreground text-sm">Loading TDS installments...</div>
          ) : ledger.milestones.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">No CLP milestones generated yet.</div>
          ) : (
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-muted-foreground bg-muted/40">
                  <th className="py-2.5 px-3">Milestone</th>
                  <th className="py-2.5 px-3">Total Amount</th>
                  <th className="py-2.5 px-3">Builder 99%</th>
                  <th className="py-2.5 px-3">1% TDS</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-sans">
                {ledger.milestones.map((m) => (
                  <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-3">
                      <span className="font-semibold text-foreground block">{m.installment_milestone_name}</span>
                      <span className="text-[10px] font-mono text-muted-foreground">{m.certificate_code}</span>
                    </td>
                    <td className="py-3 px-3 text-muted-foreground font-mono">₹{m.installment_total_amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-primary font-mono">₹{m.payable_to_builder_amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-warning font-bold font-mono">₹{m.tds_amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        m.tds_status === 'VERIFIED_BY_BUILDER'
                          ? 'bg-success-soft text-success border border-success/30'
                          : m.tds_status === 'FORM_16B_UPLOADED'
                          ? 'bg-info-soft text-info border border-info/30'
                          : m.tds_status === 'REJECTED'
                          ? 'bg-danger-soft text-destructive border border-destructive/30'
                          : 'bg-warning-soft text-warning border border-warning/30'
                      }`}>
                        {m.tds_status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-end">
                      {isBuilderStaff ? (
                        m.tds_status === 'FORM_16B_UPLOADED' ? (
                          <div className="flex gap-2 justify-end">
                            <button
                              type="button"
                              onClick={() => handleBuilderVerify(m.id, true)}
                              className="px-2.5 py-1 bg-success hover:bg-success/90 text-success-foreground font-semibold rounded-xl text-[11px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => handleBuilderVerify(m.id, false)}
                              className="px-2.5 py-1 bg-danger-soft text-destructive hover:bg-destructive/20 rounded-xl text-[11px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-[11px]">Reconciled</span>
                        )
                      ) : (
                        m.tds_status === 'PENDING_DEPOSIT' || m.tds_status === 'REJECTED' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMilestone(m);
                              setFeedback('');
                            }}
                            className="px-3 py-1 bg-warning-soft hover:bg-warning/20 border border-warning/30 text-warning font-semibold rounded-xl text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Upload Form 16B
                          </button>
                        ) : (
                          <span className="text-success text-[11px] font-semibold">✓ Certificate Submitted</span>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Upload Form Modal */}
        {selectedMilestone && (
          <div className="p-6 bg-muted/30 border-t border-border">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-bold text-foreground">
                Upload Form 16B TDS Certificate: {selectedMilestone.installment_milestone_name}
              </h4>
              <button
                type="button"
                onClick={() => setSelectedMilestone(null)}
                aria-label="Close upload form"
                className="text-muted-foreground hover:text-foreground rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-muted-foreground mb-1">Form 26QB Ack No. *</label>
                <input
                  type="text"
                  required
                  value={uploadData.form_26qb_ack_number}
                  onChange={(e) => setUploadData({ ...uploadData, form_26qb_ack_number: e.target.value })}
                  placeholder="e.g. 26QB-2026-99182"
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block text-muted-foreground mb-1">Challan Date *</label>
                <input
                  type="date"
                  required
                  value={uploadData.challan_date}
                  onChange={(e) => setUploadData({ ...uploadData, challan_date: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block text-muted-foreground mb-1">TRACES Form 16B PDF URL</label>
                <input
                  type="text"
                  value={uploadData.certificate_pdf_url}
                  onChange={(e) => setUploadData({ ...uploadData, certificate_pdf_url: e.target.value })}
                  placeholder="/uploads/form16b_sample.pdf"
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="md:col-span-3 text-end mt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-soft-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Form 16B for Reconciliation'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 bg-card border-t border-border flex justify-between items-center text-xs text-muted-foreground">
          <span>Income Tax Dept. Rule: Deduct 1% TDS on Property ≥ ₹50 Lakhs within 30 days of payment</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
