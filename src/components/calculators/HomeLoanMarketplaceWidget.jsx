import React, { useState, useEffect } from 'react';

/**
 * HomeLoanMarketplaceWidget — Multi-Bank Comparison, 60-Second Eligibility & 1-Click Multi-Bank DSA Application
 * Domain D13 (SBI, HDFC, ICICI, Axis, BOB, Kotak)
 */
export default function HomeLoanMarketplaceWidget({ propertyPrice = 7500000, propertyId = null, projectId = null }) {
    const [loanAmount, setLoanAmount] = useState(propertyPrice ? Math.round(propertyPrice * 0.8) : 5000000);
    const [tenureYears, setTenureYears] = useState(20);
    const [activeTab, setActiveTab] = useState('OFFERS'); // 'OFFERS' or 'ELIGIBILITY'
    const [bankOffers, setBankOffers] = useState([]);
    const [selectedBankIds, setSelectedBankIds] = useState([]);
    const [loading, setLoading] = useState(false);

    // 60-Second Eligibility Form State
    const [eligibilityData, setEligibilityData] = useState({
        monthly_net_income: 85000,
        current_total_emi: 12000,
        preferred_tenure: 20,
    });
    const [eligibilityResult, setEligibilityResult] = useState(null);
    const [eligibilityLoading, setEligibilityLoading] = useState(false);

    // 1-Click Multi-Bank Apply Modal
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [applyFormData, setApplyFormData] = useState({
        applicant_name: '',
        mobile: '',
        email: '',
        employment_type: 'SALARIED',
        monthly_net_income: 85000,
        current_total_emi: 12000,
        city: 'Rajkot',
        pincode: '360005',
    });
    const [applySubmitting, setApplySubmitting] = useState(false);
    const [applySuccess, setApplySuccess] = useState(null);

    useEffect(() => {
        fetchBankOffers();
    }, [loanAmount, tenureYears]);

    const fetchBankOffers = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/v1/home-loans/banks?loan_amount=${loanAmount}&tenure_years=${tenureYears}&property_value=${propertyPrice}`);
            const json = await res.json();
            if (!json.error && json.data?.offers) {
                setBankOffers(json.data.offers);
                // Pre-select top 2 banks by default if none selected
                if (selectedBankIds.length === 0 && json.data.offers.length >= 2) {
                    setSelectedBankIds([json.data.offers[0].id, json.data.offers[1].id]);
                }
            }
        } catch (e) {
            console.error('Failed to fetch bank offers:', e);
        } finally {
            setLoading(false);
        }
    };

    const handleCalculateEligibility = async (e) => {
        e.preventDefault();
        setEligibilityLoading(true);
        try {
            const res = await fetch('/api/v1/home-loans/eligibility', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eligibilityData),
            });
            const json = await res.json();
            if (!json.error) {
                setEligibilityResult(json.data);
                if (json.data.eligible && json.data.max_eligible_loan > 0) {
                    setLoanAmount(json.data.max_eligible_loan);
                }
            }
        } catch (e) {
            console.error('Eligibility calculation error:', e);
        } finally {
            setEligibilityLoading(false);
        }
    };

    const toggleBankSelection = (bankId) => {
        if (selectedBankIds.includes(bankId)) {
            setSelectedBankIds(selectedBankIds.filter((id) => id !== bankId));
        } else {
            if (selectedBankIds.length >= 3) {
                alert('You can apply to a maximum of 3 banks simultaneously for 1-click comparison.');
                return;
            }
            setSelectedBankIds([...selectedBankIds, bankId]);
        }
    };

    const handleMultiBankApplySubmit = async (e) => {
        e.preventDefault();
        if (selectedBankIds.length === 0) {
            alert('Please select at least 1 bank to proceed with the application.');
            return;
        }

        setApplySubmitting(true);
        try {
            const payload = {
                ...applyFormData,
                requested_loan_amount: loanAmount,
                property_value: propertyPrice,
                preferred_tenure_years: tenureYears,
                selected_bank_ids: selectedBankIds,
                property_id: propertyId,
                project_id: projectId,
            };

            const res = await fetch('/api/v1/home-loans/apply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!json.error) {
                setApplySuccess(json.data);
            } else {
                alert(json.message || 'Application failed');
            }
        } catch (e) {
            alert('Submission error: ' + e.message);
        } finally {
            setApplySubmitting(false);
        }
    };

    const formatINR = (val) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
    };

    return (
        <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
            {/* Header */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
                <div>
                    <h2 className="text-xl font-extrabold text-foreground m-0">
                        🏦 Multi-Bank Home Loan Offers & 60-Second Eligibility
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Compare live interest rates from India&apos;s top lenders and apply to up to 3 banks simultaneously with zero paperwork.
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex gap-1.5 bg-muted p-1 rounded-xl border border-border">
                    <button
                        type="button"
                        onClick={() => setActiveTab('OFFERS')}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === 'OFFERS'
                                ? 'bg-primary text-primary-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        📊 Bank Offers
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('ELIGIBILITY')}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === 'ELIGIBILITY'
                                ? 'bg-primary text-primary-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        ⚡ 60-Sec Eligibility
                    </button>
                </div>
            </div>

            {/* TAB 1: Live Bank Offers & Sliders */}
            {activeTab === 'OFFERS' && (
                <div>
                    {/* Controls Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6 p-4 bg-muted/50 border border-border rounded-2xl">
                        <div>
                            <div className="flex justify-between mb-1.5">
                                <label className="text-xs font-semibold text-foreground">Loan Amount</label>
                                <span className="text-sm font-extrabold text-primary">{formatINR(loanAmount)}</span>
                            </div>
                            <input
                                type="range"
                                min={1000000}
                                max={50000000}
                                step={500000}
                                value={loanAmount}
                                onChange={(e) => setLoanAmount(Number(e.target.value))}
                                className="w-full accent-primary cursor-pointer"
                            />
                            <div className="flex justify-between text-[11px] text-muted-foreground mt-1">
                                <span>₹10 Lakh</span>
                                <span>₹5 Crore</span>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-1.5">
                                <label className="text-xs font-semibold text-foreground">Loan Tenure</label>
                                <span className="text-sm font-extrabold text-primary">{tenureYears} Years</span>
                            </div>
                            <input
                                type="range"
                                min={5}
                                max={30}
                                step={1}
                                value={tenureYears}
                                onChange={(e) => setTenureYears(Number(e.target.value))}
                                className="w-full accent-primary cursor-pointer"
                            />
                            <div className="flex justify-between text-[11px] text-muted-foreground mt-1">
                                <span>5 Years</span>
                                <span>30 Years</span>
                            </div>
                        </div>
                    </div>

                    {/* Multi-Bank Action Bar */}
                    <div className="flex flex-wrap justify-between items-center gap-3 mb-4 px-4 py-3 bg-primary/10 rounded-2xl border border-primary/20">
                        <div className="text-xs text-foreground font-semibold">
                            Selected for 1-Click Multi-Bank Application: <strong className="text-primary">{selectedBankIds.length} / 3 Banks</strong>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowApplyModal(true)}
                            disabled={selectedBankIds.length === 0}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded-xl font-bold text-xs shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            🚀 Apply to {selectedBankIds.length} Selected Banks
                        </button>
                    </div>

                    {/* Bank Offers Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {bankOffers.map((offer) => {
                            const isSelected = selectedBankIds.includes(offer.id);
                            return (
                                <div
                                    key={offer.id}
                                    className={`rounded-2xl p-4 transition-all ${
                                        isSelected
                                            ? 'border-2 border-primary bg-primary/5 shadow-sm'
                                            : 'border border-border bg-card'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="m-0 text-sm font-bold text-foreground">{offer.bank_name}</h3>
                                            <span className="text-[11px] text-muted-foreground">Code: {offer.bank_code}</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => toggleBankSelection(offer.id)}
                                            className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                                isSelected
                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                    : 'border-border bg-background text-foreground hover:bg-muted'
                                            }`}
                                        >
                                            {isSelected ? '✓ Selected' : '+ Select'}
                                        </button>
                                    </div>

                                    {/* Monthly EMI & Interest Highlight */}
                                    <div className="flex justify-between bg-muted/50 border border-border px-3 py-2.5 rounded-xl mb-3">
                                        <div>
                                            <div className="text-[11px] text-muted-foreground uppercase">Monthly EMI</div>
                                            <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">{formatINR(offer.monthly_emi)}</div>
                                        </div>
                                        <div className="text-end">
                                            <div className="text-[11px] text-muted-foreground uppercase">Interest Rate</div>
                                            <div className="text-base font-extrabold text-foreground">{offer.min_interest_rate}% p.a.</div>
                                        </div>
                                    </div>

                                    <div className="text-xs text-muted-foreground mb-2">
                                        <strong className="text-foreground">Processing Fee:</strong> {offer.processing_fee_text}
                                    </div>

                                    {/* Special Features */}
                                    <ul className="mt-2 ps-4 list-disc text-[11px] text-muted-foreground space-y-0.5">
                                        {(offer.special_features || []).slice(0, 2).map((feat, i) => (
                                            <li key={i}>{feat}</li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* TAB 2: 60-Second Instant Eligibility Engine */}
            {activeTab === 'ELIGIBILITY' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Eligibility Form */}
                    <form onSubmit={handleCalculateEligibility} className="bg-muted/50 p-5 rounded-2xl border border-border space-y-4">
                        <h3 className="text-base font-bold text-foreground m-0">Calculate Max Borrowing Power</h3>

                        <div>
                            <label className="block text-xs font-semibold text-muted-foreground mb-1">Monthly Net In-Hand Income (₹) *</label>
                            <input
                                type="number"
                                required
                                min="10000"
                                value={eligibilityData.monthly_net_income}
                                onChange={(e) => setEligibilityData({ ...eligibilityData, monthly_net_income: Number(e.target.value) })}
                                className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-muted-foreground mb-1">Current Existing Monthly EMIs (₹)</label>
                            <input
                                type="number"
                                min="0"
                                value={eligibilityData.current_total_emi}
                                onChange={(e) => setEligibilityData({ ...eligibilityData, current_total_emi: Number(e.target.value) })}
                                className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-muted-foreground mb-1">Desired Loan Tenure (Years)</label>
                            <select
                                value={eligibilityData.preferred_tenure}
                                onChange={(e) => setEligibilityData({ ...eligibilityData, preferred_tenure: Number(e.target.value) })}
                                className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="15">15 Years</option>
                                <option value="20">20 Years (Recommended)</option>
                                <option value="25">25 Years</option>
                                <option value="30">30 Years</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={eligibilityLoading}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {eligibilityLoading ? 'Calculating...' : '⚡ Check 60-Second Eligibility'}
                        </button>
                    </form>

                    {/* Eligibility Output Card */}
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 flex flex-col justify-center">
                        {eligibilityResult ? (
                            eligibilityResult.eligible ? (
                                <div>
                                    <span className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold px-2.5 py-1 rounded-full uppercase">
                                        ✓ Permissible FOIR: {eligibilityResult.foir_percentage}%
                                    </span>
                                    <h3 className="mt-3 mb-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                                        {formatINR(eligibilityResult.max_eligible_loan)}
                                    </h3>
                                    <p className="mb-4 text-xs text-emerald-700/90 dark:text-emerald-300/90">
                                        Estimated Maximum Eligible Home Loan Amount
                                    </p>

                                    <div className="grid grid-cols-2 gap-3 bg-card border border-border p-3.5 rounded-xl text-xs">
                                        <div>
                                            <div className="text-muted-foreground">Max Allowable EMI</div>
                                            <div className="font-bold text-sm text-foreground">{formatINR(eligibilityResult.max_allowable_emi)}/mo</div>
                                        </div>
                                        <div>
                                            <div className="text-muted-foreground">Assumed Rate</div>
                                            <div className="font-bold text-sm text-foreground">{eligibilityResult.assumed_interest_rate}% p.a.</div>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActiveTab('OFFERS');
                                            setShowApplyModal(true);
                                        }}
                                        className="mt-5 w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        Apply for this Loan with 3 Banks →
                                    </button>
                                </div>
                            ) : (
                                <div className="text-destructive">
                                    <h3 className="m-0 text-lg font-bold">Eligibility Limit Exceeded</h3>
                                    <p className="text-xs mt-2">{eligibilityResult.reason}</p>
                                </div>
                            )
                        ) : (
                            <div className="text-center text-emerald-700 dark:text-emerald-300">
                                <div className="text-3xl mb-2">📋</div>
                                <h4 className="mb-1.5 text-sm font-bold">Instant 60-Second Sanction Estimate</h4>
                                <p className="m-0 text-xs text-muted-foreground">
                                    Fill in your net income and existing EMIs to instantly compute your RBI FOIR-compliant borrowing power.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal: 1-Click Multi-Bank Application */}
            {showApplyModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card text-card-foreground border border-border rounded-2xl p-6 max-w-md w-full shadow-card">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="m-0 text-lg font-bold text-foreground">Apply to 3 Banks Simultaneously</h3>
                            <button
                                type="button"
                                aria-label="Close"
                                onClick={() => { setShowApplyModal(false); setApplySuccess(null); }}
                                className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                ✕
                            </button>
                        </div>

                        {!applySuccess ? (
                            <form onSubmit={handleMultiBankApplySubmit} className="space-y-3">
                                <div className="bg-primary/10 border border-primary/20 p-2.5 rounded-xl text-xs text-foreground">
                                    Applying for <strong className="text-primary">{formatINR(loanAmount)}</strong> across <strong>{selectedBankIds.length} chosen banks</strong>.
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Full Name (as per PAN Card) *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Hardik Mehta"
                                        value={applyFormData.applicant_name}
                                        onChange={(e) => setApplyFormData({ ...applyFormData, applicant_name: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-muted-foreground mb-1">Mobile Number *</label>
                                        <input
                                            type="tel"
                                            required
                                            placeholder="98250 12345"
                                            value={applyFormData.mobile}
                                            onChange={(e) => setApplyFormData({ ...applyFormData, mobile: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-muted-foreground mb-1">Email Address</label>
                                        <input
                                            type="email"
                                            placeholder="hardik@example.com"
                                            value={applyFormData.email}
                                            onChange={(e) => setApplyFormData({ ...applyFormData, email: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-muted-foreground mb-1">Employment Type</label>
                                        <select
                                            value={applyFormData.employment_type}
                                            onChange={(e) => setApplyFormData({ ...applyFormData, employment_type: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            <option value="SALARIED">Salaried Employee</option>
                                            <option value="SELF_EMPLOYED_BUSINESS">Self-Employed (Business)</option>
                                            <option value="SELF_EMPLOYED_PROFESSIONAL">Professional (Doctor/CA/Lawyer)</option>
                                            <option value="NRI">NRI Applicant</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-muted-foreground mb-1">City</label>
                                        <input
                                            type="text"
                                            value={applyFormData.city}
                                            onChange={(e) => setApplyFormData({ ...applyFormData, city: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2.5 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowApplyModal(false)}
                                        className="px-4 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-semibold hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={applySubmitting}
                                        className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {applySubmitting ? 'Submitting...' : 'Submit Application'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="text-center py-4">
                                <div className="text-4xl mb-3">🎉</div>
                                <h3 className="mb-1.5 text-lg font-extrabold text-foreground">Application Dispatched!</h3>
                                <p className="mb-4 text-xs text-muted-foreground">
                                    Your application has been routed to our dedicated multi-bank DSA partners.
                                </p>
                                <div className="bg-muted/50 border border-border p-3.5 rounded-xl mb-4">
                                    <div className="text-[11px] text-muted-foreground uppercase">DSA Tracking Reference</div>
                                    <div className="text-lg font-extrabold text-primary tracking-wider mt-0.5">
                                        {applySuccess.dsa_reference_number}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => { setShowApplyModal(false); setApplySuccess(null); }}
                                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    Done
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
