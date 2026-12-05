'use client';

import React, { useState } from 'react';
import { 
  X, DollarSign, TrendingUp, ShieldCheck, AlertCircle, 
  CheckCircle, RefreshCw, Building, Tag
} from 'lucide-react';

interface MassPriceRevisionModalProps {
  projectId: number;
  projectTitle: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function MassPriceRevisionModal({
  projectId,
  projectTitle,
  onClose,
  onSuccess,
}: MassPriceRevisionModalProps) {
  const [revisionType, setRevisionType] = useState<'FLAT_PER_SQFT' | 'PERCENTAGE'>('FLAT_PER_SQFT');
  const [revisionValue, setRevisionValue] = useState<string>('200');
  const [selectedBhk, setSelectedBhk] = useState<string>('ALL');
  const [reason, setReason] = useState<string>('Festive Season Price Escalation 2026');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(revisionValue);

    if (isNaN(val) || val === 0) {
      setErrorMsg('Please enter a valid non-zero revision value.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessData(null);

    try {
      const payload: any = {
        revision_type: revisionType,
        revision_value: val,
        reason: reason.trim(),
      };

      if (selectedBhk !== 'ALL') {
        payload.bhk = parseFloat(selectedBhk);
      }

      const res = await fetch(`/api/v1/builder/projects/${projectId}/inventory/bulk-price-revision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        setErrorMsg(json.message || 'Failed to apply mass price revision.');
      } else {
        setSuccessData(json.data);
        if (onSuccess) {
          setTimeout(() => {
            onSuccess();
          }, 1800);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error applying price revision.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in" role="dialog" aria-modal="true">
      <div className="bg-card text-card-foreground border border-border rounded-2xl shadow-soft-lg max-w-lg w-full overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-muted/50 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-primary/15 text-primary rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-foreground text-base">
                Mass Price Revision
              </h3>
              <p className="text-xs text-muted-foreground">{projectTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* RERA Safety Notice */}
          <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-foreground">
              <strong>RERA Strict Protection:</strong> Price revisions apply <em>strictly</em> to units in <strong>AVAILABLE</strong> status. Units that are <strong>BOOKED, SOLD, or actively ON HOLD</strong> are immutable and automatically preserved.
            </p>
          </div>

          {/* Revision Mode Selector */}
          <div>
            <label className="block text-xs font-bold text-foreground uppercase mb-1.5">
              Revision Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRevisionType('FLAT_PER_SQFT')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  revisionType === 'FLAT_PER_SQFT'
                    ? 'border-primary bg-primary/10 text-primary shadow-sm'
                    : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                Flat Rate (₹ / sq.ft)
              </button>
              <button
                type="button"
                onClick={() => setRevisionType('PERCENTAGE')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  revisionType === 'PERCENTAGE'
                    ? 'border-primary bg-primary/10 text-primary shadow-sm'
                    : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                Percentage (%)
              </button>
            </div>
          </div>

          {/* Value Input */}
          <div>
            <label className="block text-xs font-bold text-foreground uppercase mb-1.5">
              {revisionType === 'FLAT_PER_SQFT' ? 'Price Delta (+₹ or -₹ per sq.ft)' : 'Percentage Delta (+% or -%)'}
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                value={revisionValue}
                onChange={(e) => setRevisionValue(e.target.value)}
                placeholder={revisionType === 'FLAT_PER_SQFT' ? '+250' : '+5.0'}
                className="w-full ps-9 pe-4 py-2.5 bg-background border border-input rounded-xl font-bold text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="absolute start-3 top-2.5 text-muted-foreground font-bold text-sm">
                {revisionType === 'FLAT_PER_SQFT' ? '₹' : '%'}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Enter positive value to increase prices (e.g. <code>+200</code>) or negative to discount.
            </p>
          </div>

          {/* Scope Filters */}
          <div>
            <label className="block text-xs font-bold text-foreground uppercase mb-1.5">
              Unit Configuration Scope
            </label>
            <div className="flex flex-wrap gap-2">
              {['ALL', '1', '2', '3', '4', '5'].map((bhk) => (
                <button
                  type="button"
                  key={bhk}
                  onClick={() => setSelectedBhk(bhk)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    selectedBhk === bhk
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {bhk === 'ALL' ? 'All Configurations' : `${bhk} BHK`}
                </button>
              ))}
            </div>
          </div>

          {/* Reason Field */}
          <div>
            <label className="block text-xs font-bold text-foreground uppercase mb-1.5">
              Audit Reason (Required for Compliance)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Stage 2 Slab Casting milestone price revision"
              className="w-full px-3 py-2 bg-background border border-input rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            />
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-xl text-xs text-destructive flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success Result */}
          {successData && (
            <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Successfully revised <strong>{successData.revised_units_count}</strong> AVAILABLE units across {successData.affected_towers_count} tower(s)!</span>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground text-xs font-bold rounded-xl shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Applying Revision...
                </>
              ) : (
                <>
                  <TrendingUp className="w-3.5 h-3.5" />
                  Execute Mass Revision
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
