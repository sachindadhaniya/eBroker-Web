'use client';

import React, { useState } from 'react';
import api from '@/api/axiosMiddleware';
import toast from 'react-hot-toast';

export default function InstantPreApprovalAndEscrowPanel() {
  // AA Mortgage Pre-Approval State
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [existingEmi, setExistingEmi] = useState('0');
  const [creditScore, setCreditScore] = useState('');
  const [propertyValue, setPropertyValue] = useState('');
  const [cert, setCert] = useState(null);
  const [loadingLoan, setLoadingLoan] = useState(false);

  // Escrow 1% TDS Split State
  const [grossAmount, setGrossAmount] = useState('');
  const [splitPropValue, setSplitPropValue] = useState('');
  const [splitPreview, setSplitPreview] = useState(null);
  const [settlement, setSettlement] = useState(null);
  const [loadingSplit, setLoadingSplit] = useState(false);

  const handleIssuePreApproval = async (e) => {
    e.preventDefault();
    setLoadingLoan(true);
    try {
      setCert(null);
      const { data: consentJson } = await api.post('v1/mortgage/aa-consent', { applicant_phone: applicantPhone }, { withCredentials: true });
      if (consentJson.error || !consentJson.consent?.aa_consent_handle) {
        throw new Error(consentJson.message || 'Consent request failed.');
      }
      const { data: json } = await api.post('v1/mortgage/pre-approve', {
          applicant_name: applicantName,
          monthly_income: Number(monthlyIncome),
          existing_emi: Number(existingEmi),
          credit_score: Number(creditScore),
          property_value: Number(propertyValue),
          aa_consent_handle: consentJson?.consent?.aa_consent_handle,
      }, { withCredentials: true });
      if (json.error || !json.certificate) throw new Error(json.message || 'No certificate available.');
      setCert(json.certificate);
    } catch (error) {
      toast.error(error?.message || 'Request failed. Please check your sign-in and try again.');
    } finally {
      setLoadingLoan(false);
    }
  };

  const handlePreviewSplit = async () => {
    setLoadingSplit(true);
    try {
      const { data: json } = await api.post('v1/escrow/splits/preview', {
          gross_amount: Number(grossAmount),
          property_total_value: Number(splitPropValue),
      }, { withCredentials: true });
      if (json.error || !json.preview) throw new Error(json.message || 'No preview available.');
      setSplitPreview(json.preview);
    } catch (error) {
      toast.error(error?.message || 'Request failed. Please check your sign-in and try again.');
    } finally {
      setLoadingSplit(false);
    }
  };

  const handleExecuteSplit = async () => {
    setLoadingSplit(true);
    try {
      const { data: json } = await api.post('v1/escrow/splits/execute', {
          gross_amount: Number(grossAmount),
          property_total_value: Number(splitPropValue),
          booking_reference: `ESC-${Date.now()}`,
      }, { withCredentials: true });
      if (json.error || !json.settlement) throw new Error(json.message || 'No settlement available.');
      setSettlement(json.settlement);
    } catch (error) {
      toast.error(error?.message || 'Request failed. Please check your sign-in and try again.');
    } finally {
      setLoadingSplit(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-start">
      {/* Left: 90-Second Open-Banking / AA Pre-Approval */}
      <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-success bg-success-soft px-2.5 py-1 rounded-full border border-success/20">
            90-Second Open Banking / AA Pre-Approval
          </span>
          <h3 className="text-lg font-extrabold text-foreground mt-1.5">Instant Underwritten Loan Certificate</h3>
        </div>

        <form onSubmit={handleIssuePreApproval} className="grid grid-cols-2 gap-3 text-xs">
          <div className="col-span-2">
            <label className="font-bold text-foreground">Applicant Name</label>
            <input type="text" value={applicantName} onChange={(e) => setApplicantName(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Monthly Income (₹)</label>
            <input type="number" value={monthlyIncome} onChange={(e) => setMonthlyIncome(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Existing EMIs (₹)</label>
            <input type="number" value={existingEmi} onChange={(e) => setExistingEmi(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Credit Score (CIBIL)</label>
            <input type="number" value={creditScore} onChange={(e) => setCreditScore(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Target Property Value (₹)</label>
            <input type="number" value={propertyValue} onChange={(e) => setPropertyValue(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div className="col-span-2">
            <button type="submit" disabled={loadingLoan} className="px-5 py-2.5 bg-success hover:bg-success/90 text-success-foreground font-bold rounded-xl shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
              {loadingLoan ? 'Verifying AA Consent...' : 'Generate Instant Pre-Approval Certificate'}
            </button>
          </div>
        </form>

        {cert && (
          <div className="p-4 rounded-xl bg-success-soft border border-success/25 text-xs space-y-1.5">
            <div className="flex justify-between font-bold text-success">
              <span>Certificate: {cert.certificate_code}</span>
              <span>{cert.recommended_bank_code} @ {cert.interest_rate}%</span>
            </div>
            <div className="text-lg font-extrabold text-success">
              Max Eligible Loan: ₹{Number(cert.max_eligible_loan).toLocaleString('en-IN')}
            </div>
            <div className="text-foreground">
              Est. EMI: ₹{Number(cert.estimated_emi).toLocaleString('en-IN')} • FOIR: {cert.foir_pct}% • LTV: {cert.ltv_pct}%
            </div>
            <div className="font-mono text-[10px] text-muted-foreground break-all">SHA-256: {cert.certificate_hash}</div>
          </div>
        )}
      </div>

      {/* Right: Section 194-IA 1% TDS Regulated Escrow Split Settlement */}
      <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
            Regulated Escrow Split &amp; Section 194-IA 1% TDS
          </span>
          <h3 className="text-lg font-extrabold text-foreground mt-1.5">Automated Multi-Party Disbursement</h3>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-foreground">Tranche Gross Amount (₹)</label>
            <input type="number" value={grossAmount} onChange={(e) => setGrossAmount(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Total Agreement Value (₹)</label>
            <input type="number" value={splitPropValue} onChange={(e) => setSplitPropValue(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handlePreviewSplit} disabled={loadingSplit} className="px-4 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border text-xs font-bold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
            Preview 194-IA Split
          </button>
          <button type="button" onClick={handleExecuteSplit} disabled={loadingSplit} className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-xl shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
            Execute Escrow Settlement
          </button>
        </div>

        {splitPreview && (
          <div className="p-3 rounded-xl bg-muted/50 border border-border text-xs space-y-1">
            {splitPreview.split_breakdown.map((line, idx) => (
              <div key={idx} className="flex justify-between">
                <span className="font-medium text-muted-foreground">{line.purpose}</span>
                <span className="font-bold text-foreground">₹{Number(line.amount).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}

        {settlement && (
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-xs text-foreground">
            <strong className="text-primary">Settled: {settlement.settlement_code}</strong> ({settlement.gateway_provider} • Ref: {settlement.gateway_transfer_ref})
            <div className="mt-0.5 text-muted-foreground">194-IA TDS Withheld: ₹{Number(settlement.tds_194ia_amount).toLocaleString('en-IN')} • Net Seller Payout: ₹{Number(settlement.seller_net_amount).toLocaleString('en-IN')}</div>
          </div>
        )}
      </div>
    </div>
  );
}
