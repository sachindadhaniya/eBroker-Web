'use client';

import React, { useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

export default function AiLegalAuditorModal({ isOpen = true, onClose, embedded = false }) {
  const dialogRef = useAccessibleDialog(isOpen && !embedded, onClose);
  const [title, setTitle] = useState('Builder Buyer Agreement / Lease Draft');
  const [docType, setDocType] = useState('BUILDER_BBA');
  const [rawText, setRawText] = useState(
    'The Buyer agrees that upon any delay the Developer may forfeit entire booking amount with no interest for delay and unit is allotted on super built-up basis.'
  );
  const [loading, setLoading] = useState(false);
  const [audit, setAudit] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen && !embedded) return null;

  const handleAudit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/legal/audit-document`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          document_title: title,
          document_type: docType,
          raw_text: rawText,
        }),
      });
      const json = await res.json();
      if (!json.error && json.audit) {
        setAudit(json.audit);
      } else {
        setError(json.message || 'Legal audit failed.');
      }
    } catch (err) {
      setError(err.message || 'Network error.');
    } finally {
      setLoading(false);
    }
  };

  const panel = (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 space-y-5 text-start">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-destructive bg-danger-soft px-2.5 py-1 rounded-full border border-destructive/20">
            AI Legal Red-Flag Auditor
          </span>
          <h3 className="text-xl font-extrabold text-foreground mt-1.5">
            Audit Sale Deed, Builder BBA, or Lease Agreement
          </h3>
        </div>
        {!embedded && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Close
          </button>
        )}
      </div>

      <form onSubmit={handleAudit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-foreground">Document Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Contract Type</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="BUILDER_BBA">Builder-Buyer Agreement (RERA)</option>
              <option value="SALE_AGREEMENT">Agreement to Sale (Banakhat)</option>
              <option value="LEASE_AGREEMENT">Leave &amp; License / Commercial Lease</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-foreground">Paste Clause / Contract Text</label>
          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        {error && <div className="p-3 bg-danger-soft border border-destructive/25 text-destructive text-xs rounded-xl">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-xl shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {loading ? 'Scanning Clauses...' : 'Run RERA & Contract Risk Scan'}
        </button>
      </form>

      {audit && (
        <div className="space-y-4 pt-3 border-t border-border">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-muted border border-border text-foreground">
            <div>
              <div className="text-xs text-muted-foreground">Audit Code: {audit.audit_code} ({audit.ai_provider})</div>
              <div className="text-sm font-bold mt-0.5">{audit.summary}</div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              audit.risk_level === 'CRITICAL' || audit.risk_level === 'HIGH'
                ? 'bg-destructive text-destructive-foreground'
                : audit.risk_level === 'MEDIUM'
                  ? 'bg-warning text-warning-foreground'
                  : 'bg-success text-success-foreground'
            }`}>
              {audit.risk_level} ({audit.risk_score}/100)
            </span>
          </div>

          {Array.isArray(audit.red_flags) && audit.red_flags.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-destructive">Red Flags &amp; Suggested Counter-Drafts</h4>
              {audit.red_flags.map((flag, i) => (
                <div key={i} className="p-3 rounded-xl border border-destructive/25 bg-danger-soft text-xs space-y-1">
                  <div className="flex justify-between font-bold text-destructive">
                    <span>{flag.clause_title}</span>
                    <span>{flag.severity}</span>
                  </div>
                  <p className="text-foreground">{flag.explanation}</p>
                  <p className="text-success font-semibold">Suggested Counter-Draft: {flag.counter_draft}</p>
                </div>
              ))}
            </div>
          )}

          {Array.isArray(audit.compliant_clauses) && audit.compliant_clauses.length > 0 && (
            <div className="p-3 rounded-xl border border-success/25 bg-success-soft text-xs text-success space-y-1">
              <strong>Compliant Protections Verified:</strong>
              {audit.compliant_clauses.map((c, idx) => (
                <div key={idx}>• {c}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (embedded) return panel;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="AI Legal Red-Flag Auditor"
        className="max-w-3xl w-full my-8"
      >
        {panel}
      </div>
    </div>
  );
}
