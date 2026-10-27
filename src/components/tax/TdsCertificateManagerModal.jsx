import React, { useState, useEffect } from 'react';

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
      const res = await fetch('/api/v1/tax/form-16b', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
      const res = await fetch('/api/v1/tax/verify-tds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
      <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden text-slate-100 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-xl font-bold">
              📑
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Section 194-IA (1% TDS) Tracker & Form 16B Reconciler</h2>
              <p className="text-xs text-slate-400">Mandatory 1% TDS on property purchase ≥ ₹50 Lakhs (99% Builder + 1% Form 26QB TDS)</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg text-lg">✕</button>
        </div>

        {/* Financial Stat Bar */}
        <div className="px-6 py-4 bg-slate-950/60 border-b border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Installments</span>
            <span className="text-sm font-bold text-white">₹{ledger.total_installments.toLocaleString('en-IN')}</span>
          </div>
          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Payable to Builder (99%)</span>
            <span className="text-sm font-bold text-indigo-400">₹{ledger.total_builder_payable.toLocaleString('en-IN')}</span>
          </div>
          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total TDS (1%)</span>
            <span className="text-sm font-bold text-amber-400">₹{ledger.total_tds_deductible.toLocaleString('en-IN')}</span>
          </div>
          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Reconciled TDS</span>
            <span className={`text-sm font-bold ${ledger.is_fully_reconciled ? 'text-emerald-400' : 'text-slate-300'}`}>
              ₹{ledger.verified_tds_credited.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Feedback message */}
        {feedback && (
          <div className="mx-6 mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
            <span>✓</span> {feedback}
          </div>
        )}

        {/* Table of Milestones */}
        <div className="p-6 max-h-[50vh] overflow-y-auto">
          {loading ? (
            <div className="text-center py-10 text-slate-400 text-sm">Loading TDS installments...</div>
          ) : ledger.milestones.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">No CLP milestones generated yet.</div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-800/30">
                  <th className="py-2.5 px-3">Milestone</th>
                  <th className="py-2.5 px-3">Total Amount</th>
                  <th className="py-2.5 px-3">Builder 99%</th>
                  <th className="py-2.5 px-3">1% TDS</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {ledger.milestones.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-3">
                      <span className="font-semibold text-white block">{m.installment_milestone_name}</span>
                      <span className="text-[10px] font-mono text-slate-500">{m.certificate_code}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-300 font-mono">₹{m.installment_total_amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-indigo-300 font-mono">₹{m.payable_to_builder_amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-amber-300 font-bold font-mono">₹{m.tds_amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        m.tds_status === 'VERIFIED_BY_BUILDER'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : m.tds_status === 'FORM_16B_UPLOADED'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : m.tds_status === 'REJECTED'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}>
                        {m.tds_status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {isBuilderStaff ? (
                        m.tds_status === 'FORM_16B_UPLOADED' ? (
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => handleBuilderVerify(m.id, true)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded text-[11px]"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => handleBuilderVerify(m.id, false)}
                              className="px-2.5 py-1 bg-rose-600/30 text-rose-300 hover:bg-rose-600/50 rounded text-[11px]"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-500 text-[11px]">Reconciled</span>
                        )
                      ) : (
                        m.tds_status === 'PENDING_DEPOSIT' || m.tds_status === 'REJECTED' ? (
                          <button
                            onClick={() => {
                              setSelectedMilestone(m);
                              setFeedback('');
                            }}
                            className="px-3 py-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold rounded-lg text-xs"
                          >
                            Upload Form 16B
                          </button>
                        ) : (
                          <span className="text-emerald-400 text-[11px] font-semibold">✓ Certificate Submitted</span>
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
          <div className="p-6 bg-slate-950 border-t border-slate-800">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-bold text-white">
                Upload Form 16B TDS Certificate: {selectedMilestone.installment_milestone_name}
              </h4>
              <button onClick={() => setSelectedMilestone(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Form 26QB Ack No. *</label>
                <input
                  type="text"
                  required
                  value={uploadData.form_26qb_ack_number}
                  onChange={(e) => setUploadData({ ...uploadData, form_26qb_ack_number: e.target.value })}
                  placeholder="e.g. 26QB-2026-99182"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Challan Date *</label>
                <input
                  type="date"
                  required
                  value={uploadData.challan_date}
                  onChange={(e) => setUploadData({ ...uploadData, challan_date: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">TRACES Form 16B PDF URL</label>
                <input
                  type="text"
                  value={uploadData.certificate_pdf_url}
                  onChange={(e) => setUploadData({ ...uploadData, certificate_pdf_url: e.target.value })}
                  placeholder="/uploads/form16b_sample.pdf"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="md:col-span-3 text-right mt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-md"
                >
                  {submitting ? 'Submitting...' : 'Submit Form 16B for Reconciliation'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500">
          <span>Income Tax Dept. Rule: Deduct 1% TDS on Property ≥ ₹50 Lakhs within 30 days of payment</span>
          <button onClick={onClose} className="px-4 py-1.5 bg-slate-800 text-white rounded-lg">Close</button>
        </div>
      </div>
    </div>
  );
}
