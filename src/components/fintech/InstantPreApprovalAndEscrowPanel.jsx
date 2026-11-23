'use client';

import React, { useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function InstantPreApprovalAndEscrowPanel() {
  // AA Mortgage Pre-Approval State
  const [applicantName, setApplicantName] = useState('Aarav Mehta');
  const [monthlyIncome, setMonthlyIncome] = useState('200000');
  const [existingEmi, setExistingEmi] = useState('10000');
  const [creditScore, setCreditScore] = useState('785');
  const [propertyValue, setPropertyValue] = useState('8500000');
  const [cert, setCert] = useState(null);
  const [loadingLoan, setLoadingLoan] = useState(false);

  // Escrow 1% TDS Split State
  const [grossAmount, setGrossAmount] = useState('1000000');
  const [splitPropValue, setSplitPropValue] = useState('8500000');
  const [splitPreview, setSplitPreview] = useState(null);
  const [settlement, setSettlement] = useState(null);
  const [loadingSplit, setLoadingSplit] = useState(false);

  const handleIssuePreApproval = async (e) => {
    e.preventDefault();
    setLoadingLoan(true);
    try {
      const api = getApiBaseUrl();
      const consentRes = await fetch(`${api}/v1/mortgage/aa-consent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicant_phone: '+919825000001' }),
      });
      const consentJson = await consentRes.json();

      const res = await fetch(`${api}/v1/mortgage/pre-approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicant_name: applicantName,
          monthly_income: Number(monthlyIncome),
          existing_emi: Number(existingEmi),
          credit_score: Number(creditScore),
          property_value: Number(propertyValue),
          aa_consent_handle: consentJson?.consent?.aa_consent_handle,
        }),
      });
      const json = await res.json();
      if (!json.error && json.certificate) {
        setCert(json.certificate);
      }
    } finally {
      setLoadingLoan(false);
    }
  };

  const handlePreviewSplit = async () => {
    setLoadingSplit(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/escrow/splits/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gross_amount: Number(grossAmount),
          property_total_value: Number(splitPropValue),
        }),
      });
      const json = await res.json();
      if (!json.error && json.preview) {
        setSplitPreview(json.preview);
      }
    } finally {
      setLoadingSplit(false);
    }
  };

  const handleExecuteSplit = async () => {
    setLoadingSplit(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/escrow/splits/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gross_amount: Number(grossAmount),
          property_total_value: Number(splitPropValue),
          booking_reference: `ESC-${Date.now()}`,
        }),
      });
      const json = await res.json();
      if (!json.error && json.settlement) {
        setSettlement(json.settlement);
      }
    } finally {
      setLoadingSplit(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: 90-Second Open-Banking / AA Pre-Approval */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
            90-Second Open Banking / AA Pre-Approval
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 mt-1">Instant Underwritten Loan Certificate</h3>
        </div>

        <form onSubmit={handleIssuePreApproval} className="grid grid-cols-2 gap-3 text-xs">
          <div className="col-span-2">
            <label className="font-bold text-slate-700">Applicant Name</label>
            <input type="text" value={applicantName} onChange={(e) => setApplicantName(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Monthly Income (₹)</label>
            <input type="number" value={monthlyIncome} onChange={(e) => setMonthlyIncome(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Existing EMIs (₹)</label>
            <input type="number" value={existingEmi} onChange={(e) => setExistingEmi(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Credit Score (CIBIL)</label>
            <input type="number" value={creditScore} onChange={(e) => setCreditScore(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Target Property Value (₹)</label>
            <input type="number" value={propertyValue} onChange={(e) => setPropertyValue(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div className="col-span-2">
            <button type="submit" disabled={loadingLoan} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow">
              {loadingLoan ? 'Verifying AA Consent...' : 'Generate Instant Pre-Approval Certificate'}
            </button>
          </div>
        </form>

        {cert && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1.5">
            <div className="flex justify-between font-bold text-emerald-900">
              <span>Certificate: {cert.certificate_code}</span>
              <span>{cert.recommended_bank_code} @ {cert.interest_rate}%</span>
            </div>
            <div className="text-lg font-extrabold text-emerald-800">
              Max Eligible Loan: ₹{Number(cert.max_eligible_loan).toLocaleString('en-IN')}
            </div>
            <div className="text-slate-700">
              Est. EMI: ₹{Number(cert.estimated_emi).toLocaleString('en-IN')} • FOIR: {cert.foir_pct}% • LTV: {cert.ltv_pct}%
            </div>
            <div className="font-mono text-[10px] text-slate-500 break-all">SHA-256: {cert.certificate_hash}</div>
          </div>
        )}
      </div>

      {/* Right: Section 194-IA 1% TDS Regulated Escrow Split Settlement */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
            Regulated Escrow Split &amp; Section 194-IA 1% TDS
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 mt-1">Automated Multi-Party Disbursement</h3>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700">Tranche Gross Amount (₹)</label>
            <input type="number" value={grossAmount} onChange={(e) => setGrossAmount(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Total Agreement Value (₹)</label>
            <input type="number" value={splitPropValue} onChange={(e) => setSplitPropValue(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handlePreviewSplit} disabled={loadingSplit} className="px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl">
            Preview 194-IA Split
          </button>
          <button type="button" onClick={handleExecuteSplit} disabled={loadingSplit} className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl">
            Execute Escrow Settlement
          </button>
        </div>

        {splitPreview && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            {splitPreview.split_breakdown.map((line, idx) => (
              <div key={idx} className="flex justify-between">
                <span className="font-medium text-slate-700">{line.purpose}</span>
                <span className="font-bold text-slate-900">₹{Number(line.amount).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}

        {settlement && (
          <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900">
            <strong>Settled: {settlement.settlement_code}</strong> ({settlement.gateway_provider} • Ref: {settlement.gateway_transfer_ref})
            <div>194-IA TDS Withheld: ₹{Number(settlement.tds_194ia_amount).toLocaleString('en-IN')} • Net Seller Payout: ₹{Number(settlement.seller_net_amount).toLocaleString('en-IN')}</div>
          </div>
        )}
      </div>
    </div>
  );
}
