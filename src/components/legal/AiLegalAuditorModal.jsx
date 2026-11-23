'use client';

import React, { useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function AiLegalAuditorModal({ isOpen = true, onClose, embedded = false }) {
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
    <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
            AI Legal Red-Flag Auditor
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">
            Audit Sale Deed, Builder BBA, or Lease Agreement
          </h3>
        </div>
        {!embedded && onClose && (
          <button type="button" onClick={onClose} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold">
            Close
          </button>
        )}
      </div>

      <form onSubmit={handleAudit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700">Document Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Contract Type</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
            >
              <option value="BUILDER_BBA">Builder-Buyer Agreement (RERA)</option>
              <option value="SALE_AGREEMENT">Agreement to Sale (Banakhat)</option>
              <option value="LEASE_AGREEMENT">Leave &amp; License / Commercial Lease</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700">Paste Clause / Contract Text</label>
          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-xl text-sm"
          />
        </div>

        {error && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow disabled:opacity-50"
        >
          {loading ? 'Scanning Clauses...' : 'Run RERA & Contract Risk Scan'}
        </button>
      </form>

      {audit && (
        <div className="space-y-4 pt-3 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900 text-white">
            <div>
              <div className="text-xs text-slate-400">Audit Code: {audit.audit_code} ({audit.ai_provider})</div>
              <div className="text-sm font-bold mt-0.5">{audit.summary}</div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              audit.risk_level === 'CRITICAL' || audit.risk_level === 'HIGH'
                ? 'bg-rose-500 text-white'
                : audit.risk_level === 'MEDIUM'
                  ? 'bg-amber-400 text-slate-900'
                  : 'bg-emerald-500 text-white'
            }`}>
              {audit.risk_level} ({audit.risk_score}/100)
            </span>
          </div>

          {Array.isArray(audit.red_flags) && audit.red_flags.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-rose-700">Red Flags &amp; Suggested Counter-Drafts</h4>
              {audit.red_flags.map((flag, i) => (
                <div key={i} className="p-3 rounded-xl border border-rose-200 bg-rose-50/60 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-rose-900">
                    <span>{flag.clause_title}</span>
                    <span>{flag.severity}</span>
                  </div>
                  <p className="text-slate-700">{flag.explanation}</p>
                  <p className="text-emerald-800 font-semibold">Suggested Counter-Draft: {flag.counter_draft}</p>
                </div>
              ))}
            </div>
          )}

          {Array.isArray(audit.compliant_clauses) && audit.compliant_clauses.length > 0 && (
            <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-900 space-y-1">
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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="max-w-3xl w-full my-8">{panel}</div>
    </div>
  );
}
