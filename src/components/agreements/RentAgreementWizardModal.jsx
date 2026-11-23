'use client';

import React, { useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * RentAgreementWizardModal - 4-Step Multilingual Leave & License Generator
 * Languages: English (en), Gujarati (gu - ભાડા કરાર), Hindi (hi - किरायानामा)
 * Steps:
 *  1: Landlord & Tenant KYC & Addresses
 *  2: Commercial & Lease Terms (Rent, Deposit, Escalation, Duration)
 *  3: Furniture & Fixtures Annexure & Utility Meters
 *  4: Multilingual Legal Review & e-Stamp Checkout
 */
const RentAgreementWizardModal = ({ isOpen, onClose, propertyData = {}, onAgreementGenerated }) => {
    const [step, setStep] = useState(1);
    const [language, setLanguage] = useState('en');
    const [stampState, setStampState] = useState('Gujarat');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [executedAgreement, setExecutedAgreement] = useState(null);
    const [verifying, setVerifying] = useState(false);
    const [verificationResult, setVerificationResult] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        landlord_name: 'Rajeshbhai Patel',
        landlord_phone: '+91 98250 12345',
        landlord_pan: 'ABCDE1234F',
        landlord_aadhar: '4567 8901 2345',
        landlord_address: '401, Nilkanth Heights, Bodakdev, Ahmedabad, Gujarat',
        tenant_name: 'Amit Sharma',
        tenant_phone: '+91 98765 43210',
        tenant_pan: 'WXYZP5678Q',
        tenant_aadhar: '1234 5678 9012',
        tenant_permanent_address: 'B-12, Green Park Colony, Jaipur, Rajasthan',
        tenant_occupation: 'Senior Software Engineer',
        property_address: propertyData.address || 'Flat 302, Samarpan Towers, Satellite, Ahmedabad, Gujarat - 380015',
        property_nature: 'RESIDENTIAL_FLAT',
        monthly_rent: propertyData.rent || 28000,
        security_deposit: propertyData.deposit || 84000,
        monthly_maintenance: 2500,
        escalation_pct: 5.0,
        lease_duration_months: 11,
        lock_in_months: 6,
        notice_period_days: 30,
        rent_due_day: 5,
        commencement_date: new Date().toISOString().split('T')[0],
        electricity_meter_number: 'UGVCL-7890123',
        gas_meter_number: 'AGL-PNG-45678',
        furniture_annexure: [
            { item: 'Split Air Conditioner (1.5 Ton)', count: 2, brand: 'Daikin' },
            { item: 'Double Bed with Mattress', count: 2, brand: 'Wakefit' },
            { item: '55" 4K Smart Television', count: 1, brand: 'Sony Bravia' },
            { item: 'Double Door Refrigerator (340L)', count: 1, brand: 'Samsung' },
        ]
    });

    const stampDutyFees = {
        'Gujarat': 300,
        'Maharashtra': 500,
        'Karnataka': 500,
        'Delhi': 500,
        'Rajasthan': 500
    };
    const convenienceFee = 199;
    const totalStampPayable = (stampDutyFees[stampState] || 300) + convenienceFee;

    if (!isOpen) return null;

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAddAnnexureItem = () => {
        setFormData(prev => ({
            ...prev,
            furniture_annexure: [
                ...prev.furniture_annexure,
                { item: '', count: 1, brand: '' }
            ]
        }));
    };

    const handleAnnexureChange = (index, field, value) => {
        const updated = [...formData.furniture_annexure];
        updated[index][field] = value;
        setFormData(prev => ({ ...prev, furniture_annexure: updated }));
    };

    const handleRemoveAnnexureItem = (index) => {
        setFormData(prev => ({
            ...prev,
            furniture_annexure: prev.furniture_annexure.filter((_, i) => i !== index)
        }));
    };

    const handleNext = () => setStep(prev => Math.min(4, prev + 1));
    const handleBack = () => setStep(prev => Math.max(1, prev - 1));

    const handleFinalCheckout = async () => {
        setLoading(true);
        setError(null);
        setVerificationResult(null);
        try {
            const apiBase = getApiBaseUrl();
            const payload = {
                ...formData,
                stamp_state: stampState,
                language: language,
                payment_reference: 'PG-PAY-' + Date.now()
            };

            const response = await fetch(`${apiBase}/v1/rent-agreements/initiate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();

            if (!result.error && result.agreement) {
                const checkoutRes = await fetch(`${apiBase}/v1/rent-agreements/${result.agreement.id}/checkout-stamp`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ language: language, payment_reference: 'STAMP-OK-' + Date.now() })
                });
                const checkoutJson = await checkoutRes.json();
                const finalAgreement = checkoutJson?.agreement || result.agreement;

                setExecutedAgreement(finalAgreement);
                setStep(5);
                if (onAgreementGenerated) {
                    onAgreementGenerated(finalAgreement);
                }
            } else {
                setError(result.message || 'Failed to generate agreement.');
            }
        } catch (err) {
            setError(err.message || 'Network error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyIntegrity = async () => {
        if (!executedAgreement?.agreement_code) return;
        setVerifying(true);
        setError(null);
        try {
            const hashParam = executedAgreement.document_hash
                ? `?hash=${encodeURIComponent(executedAgreement.document_hash)}`
                : '';
            const res = await fetch(
                `${getApiBaseUrl()}/v1/rent-agreements/verify/${encodeURIComponent(executedAgreement.agreement_code)}${hashParam}`
            );
            const json = await res.json();
            if (!json.error && json.verification) {
                setVerificationResult(json.verification);
            } else {
                setError(json.message || 'Verification check failed.');
            }
        } catch (err) {
            setError(err.message || 'Verification network error.');
        } finally {
            setVerifying(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-gray-100 my-8">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-sky-900 text-white px-6 py-5">
                    <div className="flex justify-between items-center">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2.5 py-0.5 rounded-full">
                                Legal PropTech Suite
                            </span>
                            <h2 className="text-xl font-bold mt-1">
                                {language === 'gu' ? 'ડિજિટલ ભાડા કરાર જનરેટર' : language === 'hi' ? 'डिजिटल किरायानामा जनरेटर' : 'Digital Leave & License Agreement'}
                            </h2>
                            <p className="text-xs text-blue-200 mt-0.5">
                                Formatted under Section 52 of The Indian Easements Act, 1882
                            </p>
                        </div>
                        {/* Language Selector */}
                        <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl border border-white/20">
                            {['en', 'gu', 'hi'].map(lang => (
                                <button
                                    key={lang}
                                    type="button"
                                    onClick={() => setLanguage(lang)}
                                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                                        language === lang ? 'bg-amber-400 text-gray-900 shadow' : 'text-white hover:bg-white/10'
                                    }`}
                                >
                                    {lang === 'en' ? 'English' : lang === 'gu' ? 'ગુજરાતી' : 'हिंदी'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Stepper Progress */}
                    <div className="flex items-center justify-between mt-6 px-4">
                        {[
                            { num: 1, label: language === 'gu' ? 'પક્ષકારો' : language === 'hi' ? 'पक्षकार' : 'Parties' },
                            { num: 2, label: language === 'gu' ? 'ભાડા શરતો' : language === 'hi' ? 'किराया शर्तें' : 'Terms' },
                            { num: 3, label: language === 'gu' ? 'ફર્નિચર યાદી' : language === 'hi' ? 'फर्नीचर अनुसूची' : 'Annexure' },
                            { num: 4, label: language === 'gu' ? 'ઇ-સ્ટેમ્પ' : language === 'hi' ? 'ई-स्टाम्प' : 'e-Stamp' }
                        ].map(s => (
                            <div key={s.num} className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition ${
                                    step >= s.num ? 'bg-amber-400 text-blue-950 shadow-md' : 'bg-white/20 text-white'
                                }`}>
                                    {s.num}
                                </div>
                                <span className="text-[11px] mt-1 text-blue-200">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Body Content */}
                <div className="p-6 max-h-[68vh] overflow-y-auto">
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {executedAgreement && (
                        <div className="space-y-4">
                            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="font-bold text-base">Official Agreement Executed &amp; Stamped</h3>
                                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                                        {executedAgreement.esign_status || executedAgreement.status || 'STAMP_PAID'}
                                    </span>
                                </div>
                                <p className="text-xs text-emerald-800 mt-1">
                                    Code: <strong className="font-mono">{executedAgreement.agreement_code}</strong>
                                    {executedAgreement.estamp_certificate_no ? ` • Certificate: ${executedAgreement.estamp_certificate_no}` : ''}
                                </p>
                            </div>

                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-2">
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">eSign Provider:</span>
                                    <span className="font-semibold text-gray-900 uppercase">{executedAgreement.esign_provider || 'internal_pdf'}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">SHA-256 Digest:</span>
                                    <span className="font-mono text-gray-900">
                                        {executedAgreement.document_hash
                                            ? `${executedAgreement.document_hash.slice(0, 16)}...${executedAgreement.document_hash.slice(-12)}`
                                            : 'Generated on PDF stream'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        window.open(
                                            `${getApiBaseUrl()}/v1/rent-agreements/${executedAgreement.id}/download-pdf`,
                                            '_blank',
                                            'noopener,noreferrer'
                                        )
                                    }
                                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow"
                                >
                                    Download Verified PDF
                                </button>
                                <button
                                    type="button"
                                    disabled={verifying}
                                    onClick={handleVerifyIntegrity}
                                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow disabled:opacity-50"
                                >
                                    {verifying ? 'Verifying...' : 'Verify Cryptographic Integrity'}
                                </button>
                            </div>

                            {verificationResult && (
                                <div
                                    className={`p-3 rounded-xl border text-xs ${
                                        verificationResult.hash_verified
                                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                            : 'bg-rose-50 border-rose-300 text-rose-900'
                                    }`}
                                >
                                    <strong>
                                        {verificationResult.hash_verified
                                            ? 'SHA-256 Integrity Verified: Document matches registered digest.'
                                            : 'Checksum mismatch detected!'}
                                    </strong>
                                    <div className="mt-1 font-mono text-[11px] break-all">
                                        {verificationResult.document_hash}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 1: Parties */}
                    {step === 1 && (
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-800 text-sm border-b pb-2">
                                1. Landlord (Licensor) & Tenant (Licensee) Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Landlord Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.landlord_name}
                                        onChange={(e) => handleInputChange('landlord_name', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Landlord Mobile</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.landlord_phone}
                                        onChange={(e) => handleInputChange('landlord_phone', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Landlord Aadhaar</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.landlord_aadhar}
                                        onChange={(e) => handleInputChange('landlord_aadhar', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Landlord PAN</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.landlord_pan}
                                        onChange={(e) => handleInputChange('landlord_pan', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Tenant Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.tenant_name}
                                        onChange={(e) => handleInputChange('tenant_name', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Tenant Mobile</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.tenant_phone}
                                        onChange={(e) => handleInputChange('tenant_phone', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Tenant Aadhaar</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.tenant_aadhar}
                                        onChange={(e) => handleInputChange('tenant_aadhar', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Tenant Occupation</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.tenant_occupation}
                                        onChange={(e) => handleInputChange('tenant_occupation', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Commercial Terms */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-800 text-sm border-b pb-2">
                                2. Commercials & Tenancy Duration
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Monthly Rent (₹)</label>
                                    <input
                                        type="number"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm font-semibold text-gray-900"
                                        value={formData.monthly_rent}
                                        onChange={(e) => handleInputChange('monthly_rent', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Security Deposit (₹)</label>
                                    <input
                                        type="number"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm font-semibold text-gray-900"
                                        value={formData.security_deposit}
                                        onChange={(e) => handleInputChange('security_deposit', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Agreement Duration</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.lease_duration_months}
                                        onChange={(e) => handleInputChange('lease_duration_months', e.target.value)}
                                    >
                                        <option value={11}>11 Months (Standard Indian Leave & License)</option>
                                        <option value={22}>22 Months</option>
                                        <option value={33}>33 Months</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Notice Period</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.notice_period_days}
                                        onChange={(e) => handleInputChange('notice_period_days', e.target.value)}
                                    >
                                        <option value={30}>30 Days (Standard)</option>
                                        <option value={60}>60 Days</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Lock-in Period</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.lock_in_months}
                                        onChange={(e) => handleInputChange('lock_in_months', e.target.value)}
                                    >
                                        <option value={6}>6 Months</option>
                                        <option value={11}>11 Months</option>
                                        <option value={0}>None</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Annual Escalation %</label>
                                    <input
                                        type="number"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.escalation_pct}
                                        onChange={(e) => handleInputChange('escalation_pct', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Furniture & Meters Annexure */}
                    {step === 3 && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b pb-2">
                                <h3 className="font-semibold text-gray-800 text-sm">
                                    3. Furniture & Fixtures Schedule (Annexure A)
                                </h3>
                                <button
                                    type="button"
                                    onClick={handleAddAnnexureItem}
                                    className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-100"
                                >
                                    + Add Item
                                </button>
                            </div>

                            <div className="space-y-2">
                                {formData.furniture_annexure.map((item, idx) => (
                                    <div key={idx} className="flex gap-2 items-center">
                                        <input
                                            type="text"
                                            placeholder="Item name (e.g. Geyser)"
                                            className="flex-1 px-3 py-1.5 border rounded-lg text-xs"
                                            value={item.item}
                                            onChange={(e) => handleAnnexureChange(idx, 'item', e.target.value)}
                                        />
                                        <input
                                            type="number"
                                            placeholder="Qty"
                                            className="w-16 px-2 py-1.5 border rounded-lg text-xs text-center"
                                            value={item.count}
                                            onChange={(e) => handleAnnexureChange(idx, 'count', e.target.value)}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Brand (optional)"
                                            className="w-28 px-2 py-1.5 border rounded-lg text-xs"
                                            value={item.brand}
                                            onChange={(e) => handleAnnexureChange(idx, 'brand', e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveAnnexureItem(idx)}
                                            className="text-red-500 hover:text-red-700 text-xs px-2"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Electricity Meter Reading / Consumer No.</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.electricity_meter_number}
                                        onChange={(e) => handleInputChange('electricity_meter_number', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Piped Gas / PNG Customer ID</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                                        value={formData.gas_meter_number}
                                        onChange={(e) => handleInputChange('gas_meter_number', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 4: e-Stamp Checkout */}
                    {step === 4 && (
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-800 text-sm border-b pb-2">
                                4. Select State & Instant e-Stamp Duty Generation
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Stamp Duty State</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm font-semibold"
                                        value={stampState}
                                        onChange={(e) => setStampState(e.target.value)}
                                    >
                                        <option value="Gujarat">Gujarat (₹300 Stamp Duty)</option>
                                        <option value="Maharashtra">Maharashtra (₹500 Stamp Duty)</option>
                                        <option value="Karnataka">Karnataka (₹500 Stamp Duty)</option>
                                        <option value="Delhi">Delhi NCT (₹500 Stamp Duty)</option>
                                        <option value="Rajasthan">Rajasthan (₹500 Stamp Duty)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-gray-700">Agreement Draft Language</label>
                                    <div className="mt-1 flex gap-2">
                                        <span className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-200">
                                            {language === 'gu' ? 'ભાડા કરાર (Gujarati)' : language === 'hi' ? 'किरायानामा (Hindi)' : 'Leave & License (English)'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Cost Breakdown */}
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2 mt-4">
                                <div className="flex justify-between text-xs text-gray-600">
                                    <span>State Government e-Stamp Duty:</span>
                                    <span className="font-semibold text-gray-900">₹ {stampDutyFees[stampState] || 300}.00</span>
                                </div>
                                <div className="flex justify-between text-xs text-gray-600">
                                    <span>SHCIL / Digital Drafting Convenience Fee:</span>
                                    <span className="font-semibold text-gray-900">₹ {convenienceFee}.00</span>
                                </div>
                                <div className="border-t pt-2 flex justify-between text-sm font-bold text-gray-900">
                                    <span>Total Payable:</span>
                                    <span className="text-emerald-700 text-base">₹ {totalStampPayable}.00</span>
                                </div>
                            </div>

                            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
                                <span>🔒</span>
                                <span>Includes Instant Official Digital Stamp Paper generation and SHA-256 tamper-evident verification.</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Controls */}
                <div className="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
                    {executedAgreement ? (
                        <>
                            <span className="text-xs text-emerald-700 font-semibold">
                                Executed Agreement Receipt Ready
                            </span>
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold shadow hover:bg-slate-800"
                            >
                                Done &amp; Close
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={step === 1 ? onClose : handleBack}
                                className="px-4 py-2 border rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100"
                            >
                                {step === 1 ? 'Cancel' : '← Back'}
                            </button>

                            <div className="flex gap-2">
                                {step < 4 ? (
                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow hover:bg-indigo-700"
                                    >
                                        Next Step →
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={loading}
                                        onClick={handleFinalCheckout}
                                        className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                        {loading ? 'Processing...' : `Pay ₹${totalStampPayable} & Generate PDF`}
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RentAgreementWizardModal;
