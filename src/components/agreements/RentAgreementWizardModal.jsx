'use client';

import React, { useState } from 'react';
import api from '@/api/axiosMiddleware';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';
import { useStatesList } from '@/hooks/useStatesList';

/**
 * RentAgreementWizardModal - 4-Step Multilingual Leave & License Generator
 * Languages: English (en), Gujarati (gu - ભાડા કરાર), Hindi (hi - किरायानामा)
 * Steps:
 *  1: Landlord & Tenant KYC & Addresses
 *  2: Commercial & Lease Terms (Rent, Deposit, Escalation, Duration)
 *  3: Furniture & Fixtures Annexure & Utility Meters
 *  4: Multilingual Legal Review & e-Stamp Checkout
 */
const RentAgreementWizardModal = ({ isOpen, onClose, propertyData = {}, selectedFormat = null, onAgreementGenerated }) => {
    const dialogRef = useAccessibleDialog(isOpen, onClose);
    const { states: registryStates, loading: statesLoading, error: statesError } = useStatesList('registry', isOpen);
    const [draft, setDraft] = useState(null);
    const [checkoutUrl, setCheckoutUrl] = useState(null);
    const [step, setStep] = useState(1);
    const [language, setLanguage] = useState('en');
    const [stampState, setStampState] = useState(propertyData?.state || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [executedAgreement, setExecutedAgreement] = useState(null);
    const [verifying, setVerifying] = useState(false);
    const [verificationResult, setVerificationResult] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        landlord_name: '',
        landlord_phone: '',
        landlord_pan: '',
        landlord_aadhar: '',
        landlord_address: '',
        tenant_name: '',
        tenant_phone: '',
        tenant_pan: '',
        tenant_aadhar: '',
        tenant_permanent_address: '',
        tenant_occupation: '',
        property_address: propertyData.address || '',
        property_nature: 'RESIDENTIAL_FLAT',
        monthly_rent: propertyData.rent || '',
        security_deposit: propertyData.deposit || '',
        monthly_maintenance: '',
        escalation_pct: '',
        lease_duration_months: '',
        lock_in_months: '',
        notice_period_days: '',
        rent_due_day: '',
        commencement_date: '',
        electricity_meter_number: '',
        gas_meter_number: '',
        furniture_annexure: []
    });

    const selectedStateMeta = registryStates.find(
        (s) => s.name.toLowerCase() === String(stampState || '').toLowerCase()
    );
    const rawStampDuty =
        selectedStateMeta?.stamp_duty_amount ??
        selectedStateMeta?.fixed_stamp_duty ??
        null;
    const convenienceFee = Number(selectedFormat?.convenience_fee ?? 0);
    const totalStampPayable =
        rawStampDuty != null ? Number(rawStampDuty) + convenienceFee : convenienceFee;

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
            const payload = {
                ...formData,
                stamp_state: stampState,
                language: language,
                ...(selectedFormat?.id ? { format_id: selectedFormat.id } : {}),
                ...(selectedFormat?.slug || selectedFormat?.category ? { agreement_format: selectedFormat.slug || selectedFormat.category } : {}),
            };

            let agreement = draft;
            if (!agreement) {
                const { data } = await api.post('v1/rent-agreements/initiate', payload);
                if (data.error || !data.agreement?.id) throw new Error(data.message || 'Unable to create draft.');
                agreement = data.agreement;
                setDraft(agreement);
            }

            const { data } = await api.post(`v1/rent-agreements/${agreement.id}/checkout-stamp`, { language });
            if (data.error) throw new Error(data.message || 'Checkout failed.');
            if (data.payment_status === 'PENDING') {
                setCheckoutUrl(/^https:\/\//i.test(data.checkout_url) ? data.checkout_url : null);
                setError('Payment pending. Complete checkout and then check the payment status.');
                return;
            }
            if (data.agreement?.payment_status !== 'PAID' || data.agreement.id !== agreement.id) {
                throw new Error('Stamp payment has not been confirmed.');
            }
            setCheckoutUrl(null);
            setExecutedAgreement(data.agreement);
            setStep(5);
            onAgreementGenerated?.(data.agreement);
        } catch (err) {
            setError(err?.message || 'Unable to confirm stamp payment.');
        } finally {
            setLoading(false);
        }
    };

    const downloadPdf = async () => {
        try {
            const { data } = await api.get(`v1/rent-agreements/${executedAgreement.id}/download-pdf`, { responseType: 'blob' });
            if (data.type !== 'application/pdf') throw new Error('PDF is unavailable.');
            const link = document.createElement('a');
            link.href = URL.createObjectURL(data);
            link.download = `agreement-${executedAgreement.id}.pdf`;
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        } catch (err) {
            setError(err?.message || 'Unable to download the agreement.');
        }
    };

    const handleVerifyIntegrity = async () => {
        if (!executedAgreement?.agreement_code) return;
        setVerifying(true);
        setError(null);
        try {
            const { data: json } = await api.get(
                `v1/rent-agreements/verify/${encodeURIComponent(executedAgreement.agreement_code)}`,
                { params: { hash: executedAgreement.document_hash } }
            );
            if (!json.error && json.verification) {
                setVerificationResult(json.verification);
            } else {
                setError(json.message || 'Verification check failed.');
            }
        } catch (err) {
            setError(err?.message || 'Verification network error.');
        } finally {
            setVerifying(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose?.();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="rent-agreement-modal-title"
                className="bg-card text-card-foreground rounded-2xl shadow-card max-w-3xl w-full overflow-hidden border border-border my-8"
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-sky-900 text-white px-6 py-5">
                    <div className="flex justify-between items-center gap-3">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2.5 py-0.5 rounded-full">
                                Legal PropTech Suite
                            </span>
                            <h2 id="rent-agreement-modal-title" className="text-xl font-bold mt-1">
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
                                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                        language === lang ? 'bg-amber-400 text-slate-900 shadow' : 'text-white hover:bg-white/10'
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
                        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {executedAgreement && (
                        <div className="space-y-4">
                            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-700 dark:text-emerald-300">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="font-bold text-base">Stamp payment confirmed</h3>
                                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                                        {executedAgreement.esign_status || executedAgreement.status || 'STAMP_PAID'}
                                    </span>
                                </div>
                                <p className="text-xs text-emerald-700/90 dark:text-emerald-300/90 mt-1">
                                    Code: <strong className="font-mono">{executedAgreement.agreement_code}</strong>
                                    {executedAgreement.estamp_certificate_no ? ` • Certificate: ${executedAgreement.estamp_certificate_no}` : ''}
                                </p>
                            </div>

                            <div className="p-4 bg-muted/50 border border-border rounded-2xl text-xs space-y-2">
                                <div className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">eSign Provider:</span>
                                    <span className="font-semibold text-foreground uppercase">{executedAgreement.esign_provider || 'internal_pdf'}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">SHA-256 Digest:</span>
                                    <span className="font-mono text-foreground">
                                        {executedAgreement.document_hash
                                            ? `${executedAgreement.document_hash.slice(0, 16)}...${executedAgreement.document_hash.slice(-12)}`
                                            : 'Generated on PDF stream'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={downloadPdf}
                                    className="px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-xl shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    Download PDF
                                </button>
                                <button
                                    type="button"
                                    disabled={verifying}
                                    onClick={handleVerifyIntegrity}
                                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {verifying ? 'Verifying...' : 'Verify Cryptographic Integrity'}
                                </button>
                            </div>

                            {verificationResult && (
                                <div
                                    className={`p-3 rounded-xl border text-xs ${
                                        verificationResult.hash_verified
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                            : 'bg-destructive/10 border-destructive/30 text-destructive'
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
                            <h3 className="font-semibold text-foreground text-sm border-b border-border pb-2">
                                1. Landlord (Licensor) & Tenant (Licensee) Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Landlord Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.landlord_name}
                                        onChange={(e) => handleInputChange('landlord_name', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Landlord Mobile</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.landlord_phone}
                                        onChange={(e) => handleInputChange('landlord_phone', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Landlord Aadhaar</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.landlord_aadhar}
                                        onChange={(e) => handleInputChange('landlord_aadhar', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Landlord PAN</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.landlord_pan}
                                        onChange={(e) => handleInputChange('landlord_pan', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="border-t border-border pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Tenant Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.tenant_name}
                                        onChange={(e) => handleInputChange('tenant_name', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Tenant Mobile</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.tenant_phone}
                                        onChange={(e) => handleInputChange('tenant_phone', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Tenant Aadhaar</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.tenant_aadhar}
                                        onChange={(e) => handleInputChange('tenant_aadhar', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Tenant Occupation</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                            <h3 className="font-semibold text-foreground text-sm border-b border-border pb-2">
                                2. Commercials & Tenancy Duration
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Monthly Rent (₹)</label>
                                    <input
                                        type="number"
                                        className="w-full mt-1 px-3 py-2 bg-background border border-input rounded-xl text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.monthly_rent}
                                        onChange={(e) => handleInputChange('monthly_rent', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Security Deposit (₹)</label>
                                    <input
                                        type="number"
                                        className="w-full mt-1 px-3 py-2 bg-background border border-input rounded-xl text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.security_deposit}
                                        onChange={(e) => handleInputChange('security_deposit', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Agreement Duration</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.lease_duration_months}
                                        onChange={(e) => handleInputChange('lease_duration_months', e.target.value)}
                                    >
                                        <option value={11}>11 Months (Standard Indian Leave & License)</option>
                                        <option value={22}>22 Months</option>
                                        <option value={33}>33 Months</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Notice Period</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.notice_period_days}
                                        onChange={(e) => handleInputChange('notice_period_days', e.target.value)}
                                    >
                                        <option value={30}>30 Days (Standard)</option>
                                        <option value={60}>60 Days</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Lock-in Period</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.lock_in_months}
                                        onChange={(e) => handleInputChange('lock_in_months', e.target.value)}
                                    >
                                        <option value={6}>6 Months</option>
                                        <option value={11}>11 Months</option>
                                        <option value={0}>None</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Annual Escalation %</label>
                                    <input
                                        type="number"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                            <div className="flex justify-between items-center border-b border-border pb-2">
                                <h3 className="font-semibold text-foreground text-sm">
                                    3. Furniture & Fixtures Schedule (Annexure A)
                                </h3>
                                <button
                                    type="button"
                                    onClick={handleAddAnnexureItem}
                                    className="px-2.5 py-1 bg-primary/10 text-primary rounded-xl text-xs font-semibold hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                                            className="flex-1 px-3 py-1.5 bg-background text-foreground border border-input rounded-xl text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            value={item.item}
                                            onChange={(e) => handleAnnexureChange(idx, 'item', e.target.value)}
                                        />
                                        <input
                                            type="number"
                                            placeholder="Qty"
                                            className="w-16 px-2 py-1.5 bg-background text-foreground border border-input rounded-xl text-xs text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            value={item.count}
                                            onChange={(e) => handleAnnexureChange(idx, 'count', e.target.value)}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Brand (optional)"
                                            className="w-28 px-2 py-1.5 bg-background text-foreground border border-input rounded-xl text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            value={item.brand}
                                            onChange={(e) => handleAnnexureChange(idx, 'brand', e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveAnnexureItem(idx)}
                                            className="text-destructive hover:text-destructive/80 text-xs px-2 py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-border pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Electricity Meter Reading / Consumer No.</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={formData.electricity_meter_number}
                                        onChange={(e) => handleInputChange('electricity_meter_number', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Piped Gas / PNG Customer ID</label>
                                    <input
                                        type="text"
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                            <h3 className="font-semibold text-foreground text-sm border-b border-border pb-2">
                                4. Select State & Instant e-Stamp Duty Generation
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Stamp Duty State</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                                        value={stampState}
                                        disabled={statesLoading}
                                        onChange={(e) => setStampState(e.target.value)}
                                    >
                                        <option value="">
                                            {statesLoading ? 'Loading states...' : 'Select state'}
                                        </option>
                                        {registryStates.map((st) => (
                                            <option key={st.name} value={st.name}>
                                                {st.name}
                                            </option>
                                        ))}
                                    </select>
                                    {statesError && (
                                        <p className="mt-1 text-[11px] text-destructive">{statesError}</p>
                                    )}
                                    {!statesLoading && !statesError && registryStates.length === 0 && (
                                        <p className="mt-1 text-[11px] text-muted-foreground">No states available.</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Agreement Draft Language</label>
                                    <div className="mt-1 flex gap-2">
                                        <span className="px-3 py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold border border-primary/30">
                                            {language === 'gu' ? 'ભાડા કરાર (Gujarati)' : language === 'hi' ? 'किरायानामा (Hindi)' : 'Leave & License (English)'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Cost Breakdown */}
                            <div className="bg-muted/50 p-4 rounded-2xl border border-border space-y-2 mt-4">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>State Government e-Stamp Duty:</span>
                                    <span className="font-semibold text-foreground">
                                        {rawStampDuty != null ? `₹ ${Number(rawStampDuty).toFixed(2)}` : 'Calculated at checkout'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>SHCIL / Digital Drafting Convenience Fee:</span>
                                    <span className="font-semibold text-foreground">
                                        {convenienceFee > 0 ? `₹ ${convenienceFee.toFixed(2)}` : '—'}
                                    </span>
                                </div>
                                <div className="border-t border-border pt-2 flex justify-between text-sm font-bold text-foreground">
                                    <span>Total Payable:</span>
                                    <span className="text-emerald-600 dark:text-emerald-400 text-base">
                                        {rawStampDuty != null || convenienceFee > 0 ? `₹ ${totalStampPayable.toFixed(2)}` : 'Confirmed at checkout'}
                                    </span>
                                </div>
                            </div>

                            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                                <span>🔒</span>
                                <span>Stamp processing begins after payment is confirmed.</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Controls */}
                <div className="bg-muted/50 px-6 py-4 border-t border-border flex justify-between items-center">
                    {executedAgreement ? (
                        <>
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                                Stamp payment received
                            </span>
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold shadow hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                Done &amp; Close
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                disabled={loading} onClick={step === 1 || draft ? onClose : handleBack}
                                className="px-4 py-2 border border-border rounded-xl text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {step === 1 || draft ? 'Close' : '← Back'}
                            </button>

                            <div className="flex gap-2">
                                {checkoutUrl && <a className="p-2 underline" href={checkoutUrl} target="_blank" rel="noopener noreferrer">Open secure checkout</a>}
                                {step < 4 ? (
                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold shadow hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        Next Step →
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={loading}
                                        onClick={handleFinalCheckout}
                                        className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow hover:bg-emerald-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {loading ? 'Processing...' : draft ? 'Check payment' : `Pay ₹${totalStampPayable} & Generate PDF`}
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
