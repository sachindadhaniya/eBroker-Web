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
        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#FFF', borderRadius: 12, border: '1px solid #E5E7EB', padding: 24, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                    <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0, color: '#111827' }}>
                        🏦 Multi-Bank Home Loan Offers & 60-Second Eligibility
                    </h2>
                    <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>
                        Compare live interest rates from India&apos;s top lenders and apply to up to 3 banks simultaneously with zero paperwork.
                    </p>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: 6, backgroundColor: '#F3F4F6', padding: 4, borderRadius: 8 }}>
                    <button
                        onClick={() => setActiveTab('OFFERS')}
                        style={{
                            padding: '6px 14px',
                            borderRadius: 6,
                            border: 'none',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            backgroundColor: activeTab === 'OFFERS' ? '#2563EB' : 'transparent',
                            color: activeTab === 'OFFERS' ? '#FFF' : '#4B5563',
                        }}
                    >
                        📊 Bank Offers
                    </button>
                    <button
                        onClick={() => setActiveTab('ELIGIBILITY')}
                        style={{
                            padding: '6px 14px',
                            borderRadius: 6,
                            border: 'none',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            backgroundColor: activeTab === 'ELIGIBILITY' ? '#2563EB' : 'transparent',
                            color: activeTab === 'ELIGIBILITY' ? '#FFF' : '#4B5563',
                        }}
                    >
                        ⚡ 60-Sec Eligibility
                    </button>
                </div>
            </div>

            {/* TAB 1: Live Bank Offers & Sliders */}
            {activeTab === 'OFFERS' && (
                <div>
                    {/* Controls Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24, padding: 16, backgroundColor: '#F9FAFB', borderRadius: 8 }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <label style={{ fontSize: 13, fontWeight: 600 }}>Loan Amount</label>
                                <span style={{ fontSize: 14, fontWeight: 800, color: '#2563EB' }}>{formatINR(loanAmount)}</span>
                            </div>
                            <input
                                type="range"
                                min={1000000}
                                max={50000000}
                                step={500000}
                                value={loanAmount}
                                onChange={(e) => setLoanAmount(Number(e.target.value))}
                                style={{ width: '100%', accentColor: '#2563EB', cursor: 'pointer' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9CA3AF' }}>
                                <span>₹10 Lakh</span>
                                <span>₹5 Crore</span>
                            </div>
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <label style={{ fontSize: 13, fontWeight: 600 }}>Loan Tenure</label>
                                <span style={{ fontSize: 14, fontWeight: 800, color: '#2563EB' }}>{tenureYears} Years</span>
                            </div>
                            <input
                                type="range"
                                min={5}
                                max={30}
                                step={1}
                                value={tenureYears}
                                onChange={(e) => setTenureYears(Number(e.target.value))}
                                style={{ width: '100%', accentColor: '#2563EB', cursor: 'pointer' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9CA3AF' }}>
                                <span>5 Years</span>
                                <span>30 Years</span>
                            </div>
                        </div>
                    </div>

                    {/* Multi-Bank Action Bar */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, padding: '10px 14px', backgroundColor: '#EFF6FF', borderRadius: 8, border: '1px solid #BFDBFE' }}>
                        <div style={{ fontSize: 13, color: '#1E40AF', fontWeight: 600 }}>
                            Selected for 1-Click Multi-Bank Application: <strong>{selectedBankIds.length} / 3 Banks</strong>
                        </div>
                        <button
                            onClick={() => setShowApplyModal(true)}
                            disabled={selectedBankIds.length === 0}
                            style={{
                                backgroundColor: selectedBankIds.length > 0 ? '#1D4ED8' : '#9CA3AF',
                                color: '#FFF',
                                border: 'none',
                                padding: '8px 16px',
                                borderRadius: 6,
                                fontWeight: 700,
                                fontSize: 13,
                                cursor: selectedBankIds.length > 0 ? 'pointer' : 'not-allowed',
                            }}
                        >
                            🚀 Apply to {selectedBankIds.length} Selected Banks
                        </button>
                    </div>

                    {/* Bank Offers Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
                        {bankOffers.map((offer) => {
                            const isSelected = selectedBankIds.includes(offer.id);
                            return (
                                <div
                                    key={offer.id}
                                    style={{
                                        border: isSelected ? '2px solid #2563EB' : '1px solid #E5E7EB',
                                        borderRadius: 10,
                                        padding: 16,
                                        backgroundColor: isSelected ? '#F8FAFC' : '#FFF',
                                        transition: 'all 0.15s ease',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                        <div>
                                            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#111827' }}>{offer.bank_name}</h3>
                                            <span style={{ fontSize: 11, color: '#6B7280' }}>Code: {offer.bank_code}</span>
                                        </div>
                                        <button
                                            onClick={() => toggleBankSelection(offer.id)}
                                            style={{
                                                padding: '4px 10px',
                                                borderRadius: 20,
                                                border: isSelected ? '1px solid #2563EB' : '1px solid #D1D5DB',
                                                backgroundColor: isSelected ? '#2563EB' : '#FFF',
                                                color: isSelected ? '#FFF' : '#374151',
                                                fontSize: 11,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            {isSelected ? '✓ Selected' : '+ Select'}
                                        </button>
                                    </div>

                                    {/* Monthly EMI & Interest Highlight */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', backgroundColor: '#F3F4F6', padding: '10px 12px', borderRadius: 8, marginBottom: 12 }}>
                                        <div>
                                            <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase' }}>Monthly EMI</div>
                                            <div style={{ fontSize: 17, fontWeight: 800, color: '#16A34A' }}>{formatINR(offer.monthly_emi)}</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase' }}>Interest Rate</div>
                                            <div style={{ fontSize: 16, fontWeight: 800, color: '#1F2937' }}>{offer.min_interest_rate}% p.a.</div>
                                        </div>
                                    </div>

                                    <div style={{ fontSize: 12, color: '#4B5563', marginBottom: 8 }}>
                                        <strong>Processing Fee:</strong> {offer.processing_fee_text}
                                    </div>

                                    {/* Special Features */}
                                    <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 11, color: '#6B7280' }}>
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
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    {/* Eligibility Form */}
                    <form onSubmit={handleCalculateEligibility} style={{ backgroundColor: '#F9FAFB', padding: 20, borderRadius: 10, border: '1px solid #E5E7EB' }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px' }}>Calculate Max Borrowing Power</h3>

                        <div style={{ marginBottom: 14 }}>
                            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Monthly Net In-Hand Income (₹) *</label>
                            <input
                                type="number"
                                required
                                min="10000"
                                value={eligibilityData.monthly_net_income}
                                onChange={(e) => setEligibilityData({ ...eligibilityData, monthly_net_income: Number(e.target.value) })}
                                style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                            />
                        </div>

                        <div style={{ marginBottom: 14 }}>
                            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Current Existing Monthly EMIs (₹)</label>
                            <input
                                type="number"
                                min="0"
                                value={eligibilityData.current_total_emi}
                                onChange={(e) => setEligibilityData({ ...eligibilityData, current_total_emi: Number(e.target.value) })}
                                style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                            />
                        </div>

                        <div style={{ marginBottom: 18 }}>
                            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Desired Loan Tenure (Years)</label>
                            <select
                                value={eligibilityData.preferred_tenure}
                                onChange={(e) => setEligibilityData({ ...eligibilityData, preferred_tenure: Number(e.target.value) })}
                                style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #D1D5DB' }}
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
                            style={{ width: '100%', backgroundColor: '#2563EB', color: '#FFF', padding: '10px 0', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer' }}
                        >
                            {eligibilityLoading ? 'Calculating...' : '⚡ Check 60-Second Eligibility'}
                        </button>
                    </form>

                    {/* Eligibility Output Card */}
                    <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        {eligibilityResult ? (
                            eligibilityResult.eligible ? (
                                <div>
                                    <span style={{ backgroundColor: '#DCFCE7', color: '#15803D', fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 12, textTransform: 'uppercase' }}>
                                        ✓ Permissible FOIR: {eligibilityResult.foir_percentage}%
                                    </span>
                                    <h3 style={{ margin: '12px 0 4px', fontSize: 26, fontWeight: 800, color: '#166534' }}>
                                        {formatINR(eligibilityResult.max_eligible_loan)}
                                    </h3>
                                    <p style={{ margin: '0 0 16px', fontSize: 13, color: '#15803D' }}>
                                        Estimated Maximum Eligible Home Loan Amount
                                    </p>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, backgroundColor: '#FFF', padding: 14, borderRadius: 8, fontSize: 12 }}>
                                        <div>
                                            <div style={{ color: '#6B7280' }}>Max Allowable EMI</div>
                                            <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{formatINR(eligibilityResult.max_allowable_emi)}/mo</div>
                                        </div>
                                        <div>
                                            <div style={{ color: '#6B7280' }}>Assumed Rate</div>
                                            <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{eligibilityResult.assumed_interest_rate}% p.a.</div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            setActiveTab('OFFERS');
                                            setShowApplyModal(true);
                                        }}
                                        style={{ marginTop: 20, width: '100%', backgroundColor: '#16A34A', color: '#FFF', padding: '10px 0', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer' }}
                                    >
                                        Apply for this Loan with 3 Banks →
                                    </button>
                                </div>
                            ) : (
                                <div style={{ color: '#991B1B' }}>
                                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Eligibility Limit Exceeded</h3>
                                    <p style={{ fontSize: 13, marginTop: 8 }}>{eligibilityResult.reason}</p>
                                </div>
                            )
                        ) : (
                            <div style={{ textAlign: 'center', color: '#15803D' }}>
                                <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
                                <h4 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>Instant 60-Second Sanction Estimate</h4>
                                <p style={{ margin: 0, fontSize: 13, color: '#4B5563' }}>
                                    Fill in your net income and existing EMIs to instantly compute your RBI FOIR-compliant borrowing power.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal: 1-Click Multi-Bank Application */}
            {showApplyModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
                    <div style={{ backgroundColor: '#FFF', borderRadius: 12, padding: 24, maxWidth: 500, width: '100%', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Apply to 3 Banks Simultaneously</h3>
                            <button onClick={() => { setShowApplyModal(false); setApplySuccess(null); }} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>✕</button>
                        </div>

                        {!applySuccess ? (
                            <form onSubmit={handleMultiBankApplySubmit}>
                                <div style={{ backgroundColor: '#EFF6FF', padding: 10, borderRadius: 6, marginBottom: 14, fontSize: 12, color: '#1E40AF' }}>
                                    Applying for <strong>{formatINR(loanAmount)}</strong> across <strong>{selectedBankIds.length} chosen banks</strong>.
                                </div>

                                <div style={{ marginBottom: 12 }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Full Name (as per PAN Card) *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Hardik Mehta"
                                        value={applyFormData.applicant_name}
                                        onChange={(e) => setApplyFormData({ ...applyFormData, applicant_name: e.target.value })}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Mobile Number *</label>
                                        <input
                                            type="tel"
                                            required
                                            placeholder="98250 12345"
                                            value={applyFormData.mobile}
                                            onChange={(e) => setApplyFormData({ ...applyFormData, mobile: e.target.value })}
                                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Email Address</label>
                                        <input
                                            type="email"
                                            placeholder="hardik@example.com"
                                            value={applyFormData.email}
                                            onChange={(e) => setApplyFormData({ ...applyFormData, email: e.target.value })}
                                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Employment Type</label>
                                        <select
                                            value={applyFormData.employment_type}
                                            onChange={(e) => setApplyFormData({ ...applyFormData, employment_type: e.target.value })}
                                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                                        >
                                            <option value="SALARIED">Salaried Employee</option>
                                            <option value="SELF_EMPLOYED_BUSINESS">Self-Employed (Business)</option>
                                            <option value="SELF_EMPLOYED_PROFESSIONAL">Professional (Doctor/CA/Lawyer)</option>
                                            <option value="NRI">NRI Applicant</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>City</label>
                                        <input
                                            type="text"
                                            value={applyFormData.city}
                                            onChange={(e) => setApplyFormData({ ...applyFormData, city: e.target.value })}
                                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                                    <button
                                        type="button"
                                        onClick={() => setShowApplyModal(false)}
                                        style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid #D1D5DB', backgroundColor: '#FFF', cursor: 'pointer' }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={applySubmitting}
                                        style={{ padding: '8px 18px', borderRadius: 6, border: 'none', backgroundColor: '#2563EB', color: '#FFF', fontWeight: 600, cursor: 'pointer' }}
                                    >
                                        {applySubmitting ? 'Submitting...' : 'Submit Application'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '16px 0' }}>
                                <div style={{ fontSize: 44, color: '#16A34A', marginBottom: 12 }}>🎉</div>
                                <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800 }}>Application Dispatched!</h3>
                                <p style={{ margin: '0 0 16px', fontSize: 13, color: '#4B5563' }}>
                                    Your application has been routed to our dedicated multi-bank DSA partners.
                                </p>
                                <div style={{ backgroundColor: '#F3F4F6', padding: 14, borderRadius: 8, marginBottom: 16 }}>
                                    <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase' }}>DSA Tracking Reference</div>
                                    <div style={{ fontSize: 18, fontWeight: 800, color: '#1D4ED8', letterSpacing: 1 }}>
                                        {applySuccess.dsa_reference_number}
                                    </div>
                                </div>
                                <button
                                    onClick={() => { setShowApplyModal(false); setApplySuccess(null); }}
                                    style={{ width: '100%', padding: '10px 0', borderRadius: 6, border: 'none', backgroundColor: '#16A34A', color: '#FFF', fontWeight: 700, cursor: 'pointer' }}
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
