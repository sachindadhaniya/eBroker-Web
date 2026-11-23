'use client';

import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import GlobalCurrencySwitcher from '../src/components/common/GlobalCurrencySwitcher';
import EmbeddedVideoTourModal from '../src/components/video/EmbeddedVideoTourModal';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * /nri-corner - NRI Global Real Estate Investment Desk
 * Time-Zone-Aware Live Video Site Visit Scheduler, FEMA / POA Checklists,
 * Multi-Currency Live Converter, and 24x7 Dedicated Concierge.
 */
export default function NriCornerPage() {
    const [selectedCurrency, setSelectedCurrency] = useState('USD');
    const [guide, setGuide] = useState(null);
    const [loading, setLoading] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState(null);
    const [videoRoomOpen, setVideoRoomOpen] = useState(false);

    // Form state for scheduling video visit
    const [formData, setFormData] = useState({
        nri_name: '',
        nri_email: '',
        nri_phone: '',
        nri_country: 'US',
        nri_timezone: 'America/New_York',
        meeting_platform: 'GOOGLE_MEET',
        scheduled_date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        scheduled_time: '10:00',
        fema_poa_requested: true,
        notes: 'Interested in 3-4 BHK luxury apartments or high-yield pre-leased commercial property in Gujarat.',
    });

    useEffect(() => {
        fetch(`${getApiBaseUrl()}/v1/nri/fema-poa-guide?country=${encodeURIComponent(formData.nri_country)}`)
            .then(res => res.json())
            .then(data => {
                if (!data.error && data.guide) setGuide(data.guide);
            })
            .catch(err => console.error(err));
    }, [formData.nri_country]);

    const handleFormChange = (field, val) => {
        setFormData(prev => ({ ...prev, [field]: val }));
    };

    const handleScheduleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setBookingSuccess(null);
        try {
            const startUtc = new Date(`${formData.scheduled_date}T${formData.scheduled_time}:00Z`).toISOString();
            const res = await fetch(`${getApiBaseUrl()}/v1/nri/schedule-video-visit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    scheduled_start_utc: startUtc,
                })
            });
            const data = await res.json();
            if (!data.error && data.schedule) {
                setBookingSuccess(data.schedule);
            }
        } catch (err) {
            alert('Failed to schedule video visit: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-gray-800">
            <Head>
                <title>NRI Investment Desk | eBroker Global Real Estate</title>
                <meta name="description" content="Dedicated NRI Investment Desk with Timezone-Aware Live Video Site Visits, FEMA & POA advisory, and Multi-Currency valuation." />
            </Head>

            {/* Top Navigation Strip */}
            <header className="bg-slate-900 border-b border-slate-800 text-white px-6 py-4 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <span className="text-xl font-black tracking-tight text-white">eBroker <span className="text-amber-400">NRI Desk</span></span>
                        <span className="hidden md:inline-block text-xs bg-amber-400/20 text-amber-300 font-bold px-2.5 py-0.5 rounded-full border border-amber-400/30">
                            Global Investors Concierge
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <GlobalCurrencySwitcher onCurrencyChange={(c) => setSelectedCurrency(c)} />
                        <a
                            href="https://wa.me/919825099887?text=Hello%20eBroker%20NRI%20Desk,%20I%20am%20interested%20in%20property%20investment."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow"
                        >
                            <span>💬</span> WhatsApp NRI Desk
                        </a>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white py-16 px-6">
                <div className="max-w-5xl mx-auto text-center space-y-4">
                    <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
                        Tailored for Non-Resident Indians & OCIs
                    </span>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                        Invest in High-Yield Indian Real Estate from Anywhere in the World
                    </h1>
                    <p className="text-sm md:text-base text-slate-300 max-w-3xl mx-auto leading-relaxed">
                        End-to-end property acquisitions in Gujarat & Tier-1 Indian cities. Enjoy 4K Live Video Site Visits in your local timezone, verified title clearance, and full FEMA / Consular POA assistance.
                    </p>
                </div>
            </section>

            {/* Main Content Area */}
            <main className="max-w-6xl mx-auto px-6 py-12 space-y-12">
                {/* 1. Time-Zone-Aware Video Site Visit Scheduler */}
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-900 to-indigo-900 p-6 text-white flex justify-between items-center">
                        <div>
                            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                                Live Interactive Virtual Walkthrough
                            </span>
                            <h2 className="text-xl font-bold mt-1">
                                Schedule a Time-Zone-Aware Video Site Visit
                            </h2>
                            <p className="text-xs text-blue-200 mt-0.5">
                                Our agent walks through the project live on 4K video while answering all your technical & layout questions.
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl border border-white/20">
                            📹
                        </div>
                    </div>

                    <div className="p-6 md:p-8">
                        {bookingSuccess ? (
                            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900 space-y-3">
                                <h4 className="font-bold text-base flex items-center gap-2">
                                    <span>🎉</span> Video Site Visit Scheduled Successfully!
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                    <div className="p-3 bg-white rounded-xl border border-emerald-100">
                                        <strong className="block text-gray-500">Your Local Time ({bookingSuccess.nri_timezone}):</strong>
                                        <span className="text-sm font-bold text-gray-900">{bookingSuccess.nri_local_time_display}</span>
                                    </div>
                                    <div className="p-3 bg-white rounded-xl border border-emerald-100">
                                        <strong className="block text-gray-500">India Site Agent Time:</strong>
                                        <span className="text-sm font-bold text-gray-900">{bookingSuccess.ist_agent_time_display}</span>
                                    </div>
                                </div>
                                <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setVideoRoomOpen(true)}
                                            className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow hover:bg-emerald-700"
                                        >
                                            Launch Built-In Video Room
                                        </button>
                                        <a
                                            href={bookingSuccess.meeting_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow hover:bg-indigo-700"
                                        >
                                            Join Meeting Link ({bookingSuccess.meeting_platform})
                                        </a>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setBookingSuccess(null)}
                                        className="text-xs text-emerald-800 underline font-semibold"
                                    >
                                        Book Another Slot
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleScheduleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-gray-700">Full Name</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
                                            placeholder="Dr. Chirag Patel"
                                            value={formData.nri_name}
                                            onChange={(e) => handleFormChange('nri_name', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700">Email Address</label>
                                        <input
                                            type="email"
                                            required
                                            className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
                                            placeholder="chirag.patel@example.com"
                                            value={formData.nri_email}
                                            onChange={(e) => handleFormChange('nri_email', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700">Mobile (with Country Code)</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
                                            placeholder="+1 201 555 0199"
                                            value={formData.nri_phone}
                                            onChange={(e) => handleFormChange('nri_phone', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-gray-700">Country of Residence</label>
                                        <select
                                            className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
                                            value={formData.nri_country}
                                            onChange={(e) => handleFormChange('nri_country', e.target.value)}
                                        >
                                            <option value="US">United States (US)</option>
                                            <option value="UK">United Kingdom (UK)</option>
                                            <option value="CA">Canada (CA)</option>
                                            <option value="UAE">United Arab Emirates (UAE)</option>
                                            <option value="AU">Australia (AU)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-gray-700">Your Local Timezone</label>
                                        <select
                                            className="w-full mt-1 px-3 py-2 border rounded-xl text-sm font-semibold"
                                            value={formData.nri_timezone}
                                            onChange={(e) => handleFormChange('nri_timezone', e.target.value)}
                                        >
                                            <option value="America/New_York">Eastern Time (New York / Toronto)</option>
                                            <option value="America/Chicago">Central Time (Chicago / Houston)</option>
                                            <option value="America/Los_Angeles">Pacific Time (California / Seattle)</option>
                                            <option value="Europe/London">GMT / BST (London, UK)</option>
                                            <option value="Asia/Dubai">GST (Dubai, UAE)</option>
                                            <option value="Australia/Sydney">AEST (Sydney, Australia)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-gray-700">Preferred Date</label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
                                            value={formData.scheduled_date}
                                            onChange={(e) => handleFormChange('scheduled_date', e.target.value)}
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-gray-700">Preferred Platform</label>
                                        <select
                                            className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
                                            value={formData.meeting_platform}
                                            onChange={(e) => handleFormChange('meeting_platform', e.target.value)}
                                        >
                                            <option value="GOOGLE_MEET">Google Meet</option>
                                            <option value="ZOOM">Zoom</option>
                                            <option value="WHATSAPP_VIDEO">WhatsApp Video</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2">
                                    <input
                                        type="checkbox"
                                        id="poa_check"
                                        checked={formData.fema_poa_requested}
                                        onChange={(e) => handleFormChange('fema_poa_requested', e.target.checked)}
                                        className="w-4 h-4 text-indigo-600 rounded"
                                    />
                                    <label htmlFor="poa_check" className="text-xs text-gray-700 font-medium">
                                        Include complimentary FEMA & Power of Attorney (POA) legal assistance checklist
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-lg transition disabled:opacity-50"
                                >
                                    {loading ? 'Scheduling...' : 'Confirm Live Video Site Visit Slot'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* 2. FEMA & Power of Attorney (POA) Legal Advisory Guide */}
                {guide && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* FEMA Rules */}
                        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 space-y-4">
                            <div className="flex items-center gap-2 text-indigo-900 border-b pb-3">
                                <span className="text-xl">⚖️</span>
                                <h3 className="font-bold text-base">RBI & FEMA Legal Advisory</h3>
                            </div>
                            <div className="space-y-3 text-xs text-gray-600">
                                <p><strong>Permissible Investments:</strong> {guide.fema_rules.eligible_investments}</p>
                                <p><strong>Restricted Properties:</strong> {guide.fema_rules.restricted_properties}</p>
                                <p><strong>Banking Channels:</strong> {guide.fema_rules.payment_methods}</p>
                                <p><strong>Repatriation Limits:</strong> {guide.fema_rules.repatriation_rules}</p>
                            </div>
                        </div>

                        {/* Power of Attorney Guide */}
                        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 space-y-4">
                            <div className="flex items-center gap-2 text-indigo-900 border-b pb-3">
                                <span className="text-xl">📜</span>
                                <h3 className="font-bold text-base">{guide.poa_guidelines.title}</h3>
                            </div>
                            <div className="space-y-2 text-xs text-gray-600">
                                <div className="p-2.5 bg-gray-50 rounded-xl">
                                    <strong className="text-gray-900 block mb-0.5">Step 1: Specific POA Drafting</strong>
                                    {guide.poa_guidelines.step_1}
                                </div>
                                <div className="p-2.5 bg-gray-50 rounded-xl">
                                    <strong className="text-gray-900 block mb-0.5">Step 2: Consular Attestation Abroad</strong>
                                    {guide.poa_guidelines.step_2}
                                </div>
                                <div className="p-2.5 bg-gray-50 rounded-xl">
                                    <strong className="text-gray-900 block mb-0.5">Step 3: Indian Sub-Registrar Adjudication</strong>
                                    {guide.poa_guidelines.step_4}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
            <EmbeddedVideoTourModal
                isOpen={videoRoomOpen}
                onClose={() => setVideoRoomOpen(false)}
                visitId={bookingSuccess?.id}
                participantName={formData.nri_name || bookingSuccess?.nri_name || 'NRI Buyer'}
            />
        </div>
    );
}
