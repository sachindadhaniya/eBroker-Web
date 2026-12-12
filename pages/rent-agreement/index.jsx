import React, { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import NewBreadcrumb from '@/components/breadcrumb/NewBreadCrumb';
import RentAgreementWizardModal from '@/components/agreements/RentAgreementWizardModal';
import { getRentAgreementFormatsApi } from '@/api/apiRoutes';
import { BiFile, BiCheckShield, BiRupee, BiTimer, BiPrinter, BiGlobe } from 'react-icons/bi';
import { FaSignature, FaStamp, FaFileContract, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { useTranslation } from '@/components/context/TranslationContext';

export default function RentAgreementPage() {
    const t = useTranslation();
    const translate = (key, fallback) => (typeof t === 'function' ? t(key) : fallback) || fallback;
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [formats, setFormats] = useState([]);
    const [loadingFormats, setLoadingFormats] = useState(true);
    const [formatsError, setFormatsError] = useState(null);
    const [selectedFormatId, setSelectedFormatId] = useState('');
    const [showPreview, setShowPreview] = useState(false);

    useEffect(() => {
        let active = true;
        const loadFormats = async () => {
            setLoadingFormats(true);
            setFormatsError(null);
            try {
                const res = await getRentAgreementFormatsApi();
                if (!active) return;
                if (res && !res.error && Array.isArray(res.formats)) {
                    setFormats(res.formats);
                    const defaultFmt = res.formats.find((f) => f.is_default) || res.formats[0];
                    if (defaultFmt) {
                        setSelectedFormatId(String(defaultFmt.id));
                    }
                } else {
                    setFormats([]);
                }
            } catch (err) {
                if (active) {
                    setFormatsError(err?.message || 'Unable to load agreement formats.');
                    setFormats([]);
                }
            } finally {
                if (active) setLoadingFormats(false);
            }
        };
        loadFormats();
        return () => {
            active = false;
        };
    }, []);

    const selectedFormat = useMemo(
        () => formats.find((f) => String(f.id) === String(selectedFormatId)) || null,
        [formats, selectedFormatId]
    );

    return (
        <Layout>
            <Head>
                <title>Digital Rent Agreement Generator | Square29 Marketplace</title>
                <meta
                    name="description"
                    content="Create legally compliant 11-month rental agreements online with e-Stamp duty, Aadhaar e-Sign, utility meter records, and multilingual legal drafts in English, Gujarati, and Hindi."
                />
            </Head>

            <NewBreadcrumb
                items={[
                    { label: 'Digital Rent Agreement', href: '/rent-agreement' },
                ]}
            />

            {/* Hero Section */}
            <div className="bg-white border-b border-slate-200 text-slate-900 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-6">
                        <FaStamp className="text-amber-600" /> State Stamp Act &amp; 11-Month Lease Compliant
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 text-slate-900">
                        Instant Digital <span className="text-indigo-600">Rental Agreement</span> Generator
                    </h1>
                    <p className="text-slate-600 text-base sm:text-lg max-w-3xl mx-auto mb-8">
                        Generate official 11-month Leave &amp; License agreements directly from home. Includes official e-Stamp duty payment, furniture annexure, utility meter records, and trilingual formats (English, ગુજરાતી ભાડા કરાર, हिंदी किरायानामा).
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <button
                            onClick={() => setIsWizardOpen(true)}
                            className="px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                        >
                            <FaFileContract className="text-lg" /> Create Rental Agreement Now
                        </button>
                        <a
                            href="#features"
                            className="px-6 py-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-base transition-all border border-slate-200"
                        >
                            How It Works
                        </a>
                    </div>
                </div>
            </div>

            {/* Value Proposition Cards */}
            <div id="features" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 text-2xl mb-4">
                            <FaStamp />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Instant e-Stamp Duty</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Pay exact state-regulated stamp duty online (Gujarat, Maharashtra, Karnataka, Rajasthan) with official certificate numbers directly embedded.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 text-2xl mb-4">
                            <BiGlobe />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Trilingual Legal Formats</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Preview and execute standard agreements in English, regional Gujarati (ભાડા કરાર દસ્તાવેજ), or Hindi (किरायानामा) with one click.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 text-2xl mb-4">
                            <BiCheckShield />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Annexure & Meter Records</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Itemize all furniture, appliances, electric meter, and PNG gas meter readings to safeguard security deposits and prevent move-out disputes.
                        </p>
                    </div>
                </div>

                {/* Live Admin-Configured Agreement Formats Selector */}
                <div className="mt-12 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                                Select Agreement Format
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                Choose from live legal templates with pre-configured stamp duty and standard clauses.
                            </p>
                        </div>
                        {selectedFormat && (
                            <button
                                type="button"
                                onClick={() => setIsWizardOpen(true)}
                                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-all"
                            >
                                Use Selected Format
                            </button>
                        )}
                    </div>

                    {loadingFormats ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="h-28 rounded-2xl bg-gray-100 animate-pulse" />
                            ))}
                        </div>
                    ) : formatsError ? (
                        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                            {formatsError}
                        </div>
                    ) : formats.length === 0 ? (
                        <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-gray-300 text-center text-xs text-gray-500">
                            No rent agreement formats are currently configured. You can still launch the standard wizard below.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {formats.map((fmt) => {
                                    const isSelected = String(fmt.id) === String(selectedFormatId);
                                    return (
                                        <button
                                            key={fmt.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedFormatId(String(fmt.id));
                                            }}
                                            className={`text-left p-4 rounded-2xl border transition-all ${
                                                isSelected
                                                    ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                                                    : 'border-gray-200 bg-white hover:border-indigo-300'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                                                    {String(fmt.category || 'STANDARD').replace(/_/g, ' ')}
                                                </span>
                                                {fmt.is_default && (
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                                        Default
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-sm font-bold text-gray-900 mb-1">
                                                {fmt.name}
                                            </h3>
                                            <div className="text-[11px] text-gray-600 flex flex-wrap gap-3">
                                                <span>
                                                    Stamp Duty: <strong>{fmt.default_stamp_duty_pct ?? 0}%</strong>
                                                </span>
                                                {fmt.default_registration_fee ? (
                                                    <span>
                                                        Reg. Fee: <strong>₹{Number(fmt.default_registration_fee).toLocaleString('en-IN')}</strong>
                                                    </span>
                                                ) : null}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {selectedFormat && (
                                <div className="rounded-2xl border border-gray-200 bg-slate-50 overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setShowPreview((prev) => !prev)}
                                        className="w-full px-5 py-3 flex items-center justify-between text-xs font-bold text-gray-800 hover:bg-slate-100 transition-colors"
                                    >
                                        <span>
                                            Live Template Preview: {selectedFormat.name}
                                        </span>
                                        {showPreview ? <FaChevronUp /> : <FaChevronDown />}
                                    </button>
                                    {showPreview && (
                                        <div className="p-5 border-t border-gray-200 bg-white space-y-3 text-xs text-gray-700">
                                            {selectedFormat.template_body && (
                                                <pre className="whitespace-pre-wrap font-sans bg-slate-50 p-4 rounded-xl border border-gray-200 text-xs leading-relaxed max-h-64 overflow-y-auto">
                                                    {selectedFormat.template_body}
                                                </pre>
                                            )}
                                            {Array.isArray(selectedFormat.clauses_json) && selectedFormat.clauses_json.length > 0 && (
                                                <div>
                                                    <h4 className="font-bold text-gray-900 mb-1.5">Included Standard Clauses:</h4>
                                                    <ul className="list-disc pl-5 space-y-1 text-gray-600">
                                                        {selectedFormat.clauses_json.map((clause, idx) => (
                                                            <li key={idx}>{clause}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* 4-Step Process Section */}
                <div className="mt-16 bg-slate-50 rounded-3xl p-8 sm:p-12 border border-gray-200">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 text-center mb-10">
                        Complete In 4 Simple Steps
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white rounded-xl p-5 border border-gray-200">
                            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center mb-3">1</div>
                            <h4 className="font-bold text-gray-900 mb-1">Parties & KYC</h4>
                            <p className="text-xs text-gray-600">Enter Landlord and Tenant names, mobile, PAN, and Aadhaar numbers.</p>
                        </div>
                        <div className="bg-white rounded-xl p-5 border border-gray-200">
                            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center mb-3">2</div>
                            <h4 className="font-bold text-gray-900 mb-1">Commercial Terms</h4>
                            <p className="text-xs text-gray-600">Specify monthly rent, security deposit, notice period, and escalation %.</p>
                        </div>
                        <div className="bg-white rounded-xl p-5 border border-gray-200">
                            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center mb-3">3</div>
                            <h4 className="font-bold text-gray-900 mb-1">Inventory & Meters</h4>
                            <p className="text-xs text-gray-600">List ACs, beds, electronics, and electric/gas meter numbers.</p>
                        </div>
                        <div className="bg-white rounded-xl p-5 border border-gray-200">
                            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center mb-3">4</div>
                            <h4 className="font-bold text-gray-900 mb-1">e-Stamp & Execute</h4>
                            <p className="text-xs text-gray-600">Review legal clauses in EN/GU/HI, pay stamp duty, and download PDF.</p>
                        </div>
                    </div>
                    <div className="mt-8 text-center">
                        <button
                            onClick={() => setIsWizardOpen(true)}
                            className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
                        >
                            Launch Agreement Wizard
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal Generator */}
            <RentAgreementWizardModal
                isOpen={isWizardOpen}
                onClose={() => setIsWizardOpen(false)}
                selectedFormat={selectedFormat}
                onAgreementGenerated={(agreement) => {
                    console.log('Agreement generated:', agreement);
                }}
            />
        </Layout>
    );
}

