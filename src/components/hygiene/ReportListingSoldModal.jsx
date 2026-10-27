import React, { useState } from 'react';

export default function ReportListingSoldModal({ isOpen, onClose, propertyId, propertyTitle, buyerId = 1 }) {
  const [flagType, setFlagType] = useState('CROWD_REPORT_SOLD');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/hygiene/report-sold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: propertyId,
          buyer_id: buyerId,
          flag_type: flagType,
          notes: notes,
        }),
      });

      const json = await res.json();
      if (!json.error) {
        setResult(json.result);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-6 text-slate-100 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚠️</span>
            <h4 className="text-base font-bold text-white">Report Listing Status</h4>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        {result ? (
          <div className="text-center py-6 space-y-3">
            <span className="text-4xl block">
              {result.auto_paused ? '🛡️' : '📝'}
            </span>
            <h5 className="text-sm font-bold text-white">Thank you for your report!</h5>
            <p className="text-xs text-slate-400 leading-relaxed">
              {result.message}
            </p>
            {result.auto_paused && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-semibold">
                ✓ 1 Contact Unlock Credit has been refunded to your account!
              </div>
            )}
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <p className="text-slate-400 leading-relaxed">
              Did the seller inform you that <strong className="text-white">{propertyTitle}</strong> is already sold or rented?
            </p>

            <div className="space-y-2">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-800 bg-slate-800/40 cursor-pointer hover:bg-slate-800/70">
                <input
                  type="radio"
                  name="flag_type"
                  checked={flagType === 'CROWD_REPORT_SOLD'}
                  onChange={() => setFlagType('CROWD_REPORT_SOLD')}
                  className="text-indigo-600"
                />
                <div>
                  <strong className="block text-white text-xs">Already Sold / Rented Out</strong>
                  <span className="text-[10px] text-slate-400">Seller confirmed unit is off-market</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-800 bg-slate-800/40 cursor-pointer hover:bg-slate-800/70">
                <input
                  type="radio"
                  name="flag_type"
                  checked={flagType === 'CROWD_REPORT_WRONG_INFO'}
                  onChange={() => setFlagType('CROWD_REPORT_WRONG_INFO')}
                  className="text-indigo-600"
                />
                <div>
                  <strong className="block text-white text-xs">Wrong Asking Price / Fake Photos</strong>
                  <span className="text-[10px] text-slate-400">Quoted rate or details differ from listing</span>
                </div>
              </label>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Additional Feedback (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Broker said sold 2 weeks ago"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-[11px] leading-relaxed">
              💡 <strong>Buyer Protection Rule:</strong> When 3 verified buyers report an unavailable listing, it is instantly auto-paused and your contact unlock credit is fully refunded.
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
            >
              {submitting ? 'Submitting Report...' : 'Submit Report & Check Refund'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
