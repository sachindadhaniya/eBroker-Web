import React, { useState } from 'react';
import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import NewBreadcrumb from '@/components/breadcrumb/NewBreadCrumb';
import RentAgreementWizardModal from '@/components/agreements/RentAgreementWizardModal';
import { BiFile, BiCheckShield, BiRupee, BiTimer, BiPrinter, BiGlobe } from 'react-icons/bi';
import { FaSignature, FaStamp, FaFileContract } from 'react-icons/fa';
import { useTranslation } from '@/components/context/TranslationContext';

export default function RentAgreementPage() {
    const t = useTranslation();
    const translate = (key, fallback) => (typeof t === 'function' ? t(key) : fallback) || fallback;
    const [isWizardOpen, setIsWizardOpen] = useState(false);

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
                    { label: translate('home', 'Home'), href: '/' },
                    { label: 'Digital Rent Agreement', href: '/rent-agreement' },
                ]}
            />

            {/* Hero Section */}
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-6">
                        <FaStamp className="text-amber-400" /> State Stamp Act & 11-Month Lease Compliant
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
                        Instant Digital <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200">Rental Agreement</span> Generator
                    </h1>
                    <p className="text-slate-300 text-base sm:text-lg max-w-3xl mx-auto mb-8">
                        Generate official 11-month Leave & License agreements directly from home. Includes official e-Stamp duty payment, furniture annexure, utility meter records, and trilingual formats (English, ગુજરાતી ભાડા કરાર, हिंदी किरायानामा).
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <button
                            onClick={() => setIsWizardOpen(true)}
                            className="px-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-base shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 cursor-pointer"
                        >
                            <FaFileContract className="text-lg" /> Create Rental Agreement Now
                        </button>
                        <a
                            href="#features"
                            className="px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-base transition-all border border-white/20"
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
                onAgreementGenerated={(agreement) => {
                    console.log('Agreement generated:', agreement);
                }}
            />
        </Layout>
    );
}

