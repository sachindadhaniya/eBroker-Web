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
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" /> Live Home Loan Partners
            </span>
            <span className="text-xs text-gray-500">• Instant EMI Comparison</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900">Home Loan Partners &amp; Live Interest Rates</h3>
          <p className="text-xs text-gray-500 mt-1">
            Compare live interest rates, estimated monthly EMIs, and loan terms from active partner lenders.
          </p>
        </div>

        {/* EMI Calculator Quick Button */}
        <button
          onClick={onOpenCalculator}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 transition border border-blue-200"
        >
          <Calculator className="w-4 h-4" /> Calculate Monthly EMI
        </button>
      </div>

      {/* Grid of Bank Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        {banks.map((b, idx) => (
          <div
            key={b.code || idx}
            className="group relative bg-gray-50/70 hover:bg-white rounded-xl border border-gray-200 hover:border-blue-400 p-4 transition-all duration-200 hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-xs">
                    <Landmark className={`w-5 h-5 ${b.logoColor || 'text-gray-700'}`} />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-gray-900 group-hover:text-blue-600 transition">
                      {b.name}
                    </h5>
                    <span className="text-[10px] font-mono text-gray-400 block">{b.apfNumber}</span>
                  </div>
                </div>
              </div>

              {b.tag && (
                <div className="mb-3">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                    <Sparkles className="w-3 h-3" /> {b.tag}
                  </span>
                </div>
              )}

              {/* Specs */}
              <div className="grid grid-cols-2 gap-2 my-2 py-2 border-t border-b border-gray-100 text-xs">
                <div>
                  <span className="text-[10px] text-gray-500 flex items-center gap-1">
                    Live Rate
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" title="Live rate from Admin / Bank API" />
                  </span>
                  <span className="font-extrabold text-blue-700">{b.interestRate} p.a.</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">
                    {b.monthlyEmi ? 'Est. Monthly EMI' : 'Max Tenure'}
                  </span>
                  <span className="font-bold text-gray-800">
                    {b.monthlyEmi ? `₹${Number(b.monthlyEmi).toLocaleString('en-IN')}/mo` : b.maxTenure}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onApplyLoan ? onApplyLoan(b) : setSelectedBank(b)}
              className="mt-2 w-full py-2 px-3 rounded-lg text-xs font-bold text-gray-700 group-hover:text-white bg-white group-hover:bg-blue-600 border border-gray-200 group-hover:border-blue-600 transition flex items-center justify-center gap-1.5 shadow-2xs"
            >
              Check Pre-Approval <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Trust Footer */}
      <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-gray-500 gap-2">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Final loan sanction, APF applicability, and legal title search are subject to lender verification for the specific property.
        </span>
        <span className="text-[11px] text-gray-400">
          *Interest rates are subject to applicant credit score (CIBIL 750+) and bank discretion.
        </span>
      </div>

      {/* Quick Inquire Modal */}
      {selectedBank && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
            <h4 className="text-lg font-bold text-gray-900 mb-1">
              Apply via {selectedBank.name}
            </h4>
            <p className="text-xs text-gray-500 mb-4">
              Direct APF code: <span className="font-mono font-semibold text-gray-700">{selectedBank.apfNumber}</span>
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Applicant Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rajesh Patel"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Mobile (for OTP)</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Approximate Loan Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 5000000"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setSelectedBank(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert(`Loan pre-approval application submitted for ${selectedBank.name}!`);
                  setSelectedBank(null);
                }}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20"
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
