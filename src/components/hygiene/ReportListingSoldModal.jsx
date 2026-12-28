import React, { useState } from 'react';
import api from '@/api/axiosMiddleware';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

export default function ReportListingSoldModal({ isOpen, onClose, propertyId, propertyTitle, buyerId = 1 }) {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  const [flagType, setFlagType] = useState('CROWD_REPORT_SOLD');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('v1/hygiene/report-sold', {
        property_id: propertyId,
        buyer_id: buyerId,
        flag_type: flagType,
        notes: notes,
      });

      const json = res.data || {};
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-listing-sold-modal-title"
        className="bg-card text-card-foreground border border-border w-full max-w-md rounded-2xl shadow-card p-6 animate-in fade-in zoom-in duration-200 text-start"
      >
        <div className="flex justify-between items-center pb-3 border-b border-border mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚠️</span>
            <h4 id="report-listing-sold-modal-title" className="text-base font-bold text-foreground">Report Listing Status</h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted-foreground hover:text-foreground p-1 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {result ? (
          <div className="text-center py-6 space-y-3">
            <span className="text-4xl block">
              {result.auto_paused ? '🛡️' : '📝'}
            </span>
            <h5 className="text-sm font-bold text-foreground">Thank you for your report!</h5>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {result.message}
            </p>
            {result.auto_paused && (
              <div className="p-3 bg-success-soft border border-success/25 rounded-xl text-success text-xs font-semibold">
                ✓ 1 Contact Unlock Credit has been refunded to your account!
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-4 px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <p className="text-muted-foreground leading-relaxed">
              Did the seller inform you that <strong className="text-foreground">{propertyTitle}</strong> is already sold or rented?
            </p>

            <div className="space-y-2">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-muted/40 cursor-pointer hover:bg-muted/70 transition">
                <input
                  type="radio"
                  name="flag_type"
                  checked={flagType === 'CROWD_REPORT_SOLD'}
                  onChange={() => setFlagType('CROWD_REPORT_SOLD')}
                  className="accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <div>
                  <strong className="block text-foreground text-xs">Already Sold / Rented Out</strong>
                  <span className="text-[10px] text-muted-foreground">Seller confirmed unit is off-market</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-muted/40 cursor-pointer hover:bg-muted/70 transition">
                <input
                  type="radio"
                  name="flag_type"
                  checked={flagType === 'CROWD_REPORT_WRONG_INFO'}
                  onChange={() => setFlagType('CROWD_REPORT_WRONG_INFO')}
                  className="accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <div>
                  <strong className="block text-foreground text-xs">Wrong Asking Price / Fake Photos</strong>
                  <span className="text-[10px] text-muted-foreground">Quoted rate or details differ from listing</span>
                </div>
              </label>
            </div>

            <div>
              <label className="block text-muted-foreground mb-1">Additional Feedback (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Broker said sold 2 weeks ago"
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="p-3 bg-warning-soft border border-warning/25 rounded-xl text-warning text-[11px] leading-relaxed">
              💡 <strong>Buyer Protection Rule:</strong> When 3 verified buyers report an unavailable listing, it is instantly auto-paused and your contact unlock credit is fully refunded.
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold text-xs rounded-xl shadow-soft-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              {submitting ? 'Submitting Report...' : 'Submit Report & Check Refund'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
