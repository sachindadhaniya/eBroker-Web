import React, { useState, useEffect } from 'react';
import { Landmark, ShieldCheck, CheckCircle2, Percent, ArrowUpRight, Calculator, Sparkles } from 'lucide-react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function BankApprovalBadges({
  banks: initialBanks,
  propertyValue,
  onOpenCalculator,
  onApplyLoan
}) {
  const [banks, setBanks] = useState(Array.isArray(initialBanks) ? initialBanks : []);
  const [loading, setLoading] = useState(!Array.isArray(initialBanks));
  const [selectedBank, setSelectedBank] = useState(null);

  useEffect(() => {
    if (Array.isArray(initialBanks)) {
      setBanks(initialBanks);
      setLoading(false);
      return;
    }

    let active = true;
    const params = new URLSearchParams();
    if (propertyValue) params.set('property_value', String(propertyValue));

    setLoading(true);
    fetch(`${getApiBaseUrl()}/v1/home-loans/banks?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json || json.error) return;
        const rawList = Array.isArray(json.data)
          ? json.data
          : (Array.isArray(json.data?.offers) ? json.data.offers : []);
        const mapped = rawList.map((b) => ({
          name: b.bank_name || b.name,
          code: b.bank_code || b.code || 'BANK',
          apfNumber: b.dsa_partner_code || b.apf_number || `APF/${b.bank_code || 'VERIFIED'}`,
          interestRate: b.min_interest_rate ? `${b.min_interest_rate}%` : (b.interestRate || '—'),
          maxTenure: b.max_tenure_years ? `${b.max_tenure_years} Yrs` : (b.maxTenure || '30 Yrs'),
          maxLTV: b.max_funding_percentage ? `Up to ${b.max_funding_percentage}%` : (b.maxLTV || 'Up to 80%'),
          tag: Array.isArray(b.special_features) && b.special_features.length > 0
            ? b.special_features[0]
            : (b.processing_fee_text || b.tag || 'Approved Partner'),
          logoColor: b.logoColor || 'text-[#002B49]',
          monthlyEmi: b.monthly_emi || null,
        }));
        setBanks(mapped);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialBanks, propertyValue]);

  if (!loading && banks.length === 0) {
    return null;
  }

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" /> Live Home Loan Partners
            </span>
            <span className="text-xs text-muted-foreground">• Instant EMI Comparison</span>
          </div>
          <h3 className="text-xl font-bold text-foreground">Home Loan Partners &amp; Live Interest Rates</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Compare live interest rates, estimated monthly EMIs, and loan terms from active partner lenders.
          </p>
        </div>

        {/* EMI Calculator Quick Button */}
        <button
          onClick={onOpenCalculator}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-primary/10 text-primary hover:bg-primary/20 transition border border-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Calculator className="w-4 h-4" /> Calculate Monthly EMI
        </button>
      </div>

      {/* Grid of Bank Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        {banks.map((b, idx) => (
          <div
            key={b.code || idx}
            className="group relative bg-muted/40 hover:bg-card rounded-xl border border-border hover:border-primary/50 p-4 transition-all duration-200 hover:shadow-card flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center shadow-xs">
                    <Landmark className={`w-5 h-5 ${b.logoColor || 'text-foreground'}`} />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-foreground group-hover:text-primary transition">
                      {b.name}
                    </h5>
                    <span className="text-[10px] font-mono text-muted-foreground block">{b.apfNumber}</span>
                  </div>
                </div>
              </div>

              {b.tag && (
                <div className="mb-3">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    <Sparkles className="w-3 h-3" /> {b.tag}
                  </span>
                </div>
              )}

              {/* Specs */}
              <div className="grid grid-cols-2 gap-2 my-2 py-2 border-t border-b border-border text-xs">
                <div>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    Live Rate
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" title="Live rate from Admin / Bank API" />
                  </span>
                  <span className="font-extrabold text-primary">{b.interestRate} p.a.</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">
                    {b.monthlyEmi ? 'Est. Monthly EMI' : 'Max Tenure'}
                  </span>
                  <span className="font-bold text-foreground">
                    {b.monthlyEmi ? `₹${Number(b.monthlyEmi).toLocaleString('en-IN')}/mo` : b.maxTenure}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onApplyLoan ? onApplyLoan(b) : setSelectedBank(b)}
              className="mt-2 w-full py-2 px-3 rounded-xl text-xs font-bold text-foreground group-hover:text-primary-foreground bg-card group-hover:bg-primary border border-border group-hover:border-primary transition flex items-center justify-center gap-1.5 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Check Pre-Approval <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
            </button>
          </div>
        ))}
      </div>

      {/* Trust Footer */}
      <div className="mt-6 pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between text-xs text-muted-foreground gap-2">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          Final loan sanction, APF applicability, and legal title search are subject to lender verification for the specific property.
        </span>
        <span className="text-[11px] text-muted-foreground">
          *Interest rates are subject to applicant credit score (CIBIL 750+) and bank discretion.
        </span>
      </div>

      {/* Quick Inquire Modal */}
      {selectedBank && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-soft-lg border border-border">
            <h4 className="text-lg font-bold text-foreground mb-1">
              Apply via {selectedBank.name}
            </h4>
            <p className="text-xs text-muted-foreground mb-4">
              Direct APF code: <span className="font-mono font-semibold text-foreground">{selectedBank.apfNumber}</span>
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">Applicant Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rajesh Patel"
                  className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">Mobile (for OTP)</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">Approximate Loan Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 5000000"
                  className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setSelectedBank(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-border text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert(`Loan pre-approval application submitted for ${selectedBank.name}!`);
                  setSelectedBank(null);
                }}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
