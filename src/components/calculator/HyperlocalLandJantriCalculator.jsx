'use client';

import React, { useState, useEffect } from 'react';
import { calculateHyperlocalLandApi, getLandZonesAndUnitsApi } from '@/api/apiRoutes';

const POPULAR_STATES = [
    'Gujarat', 'Maharashtra', 'Karnataka', 'Delhi', 'Uttar Pradesh',
    'Tamil Nadu', 'Telangana', 'Rajasthan', 'Haryana', 'West Bengal',
    'Madhya Pradesh', 'Kerala', 'Punjab', 'Andhra Pradesh'
];

export default function HyperlocalLandJantriCalculator({
    initialState = 'Gujarat',
    initialCity = 'Ahmedabad',
    initialLocality = 'Sanand',
    initialArea = 500,
    initialUnit = 'SQYD_VAAR',
    initialPrice = 4500000,
    initialClassification = 'NA_RESIDENTIAL',
}) {
    const [state, setState] = useState(initialState);
    const [city, setCity] = useState(initialCity);
    const [locality, setLocality] = useState(initialLocality);
    const [classification, setClassification] = useState(initialClassification);
    const [area, setArea] = useState(initialArea);
    const [unit, setUnit] = useState(initialUnit);
    const [askingPrice, setAskingPrice] = useState(initialPrice);
    const [gender, setGender] = useState('all');
    const [isIndustrial, setIsIndustrial] = useState(false);
    const [industrialEstate, setIndustrialEstate] = useState('');

    const [metadata, setMetadata] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeUnitTab, setActiveUnitTab] = useState('SQYD_VAAR');

    // Fetch supported metadata
    useEffect(() => {
        const fetchMeta = async () => {
            try {
                const res = await getLandZonesAndUnitsApi();
                if (!res.error && res.metadata) {
                    setMetadata(res.metadata);
                }
            } catch (err) {
                console.error('Error fetching land metadata:', err);
            }
        };
        fetchMeta();
    }, []);

    // Recalculate on input changes
    useEffect(() => {
        const calculate = async () => {
            if (!area || area <= 0) return;
            setLoading(true);
            try {
                const payload = {
                    state,
                    city,
                    locality,
                    land_classification: classification,
                    area: Number(area),
                    unit,
                    asking_price: Number(askingPrice) || 0,
                    buyer_gender: gender,
                    is_industrial_zone: isIndustrial || classification === 'GIDC_INDUSTRIAL',
                    industrial_estate_name: industrialEstate || undefined,
                };
                const res = await calculateHyperlocalLandApi(payload);
                if (!res.error && res.data) {
                    setResult(res.data);
                }
            } catch (err) {
                console.error('Land calculation failed:', err);
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(() => {
            calculate();
        }, 200);

        return () => clearTimeout(timer);
    }, [state, city, locality, classification, area, unit, askingPrice, gender, isIndustrial, industrialEstate]);

    const formatInr = (num) => '₹ ' + Number(num || 0).toLocaleString('en-IN');

    return (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden my-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-2">
                            <span>🌾</span> Hyperlocal Land & Revenue Intelligence
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                            Hyperlocal Land & {result?.state_nomenclature || 'Jantri'} Calculator
                        </h2>
                        <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                            Statutory land valuation covering <strong>Kheti / Agricultural</strong>, <strong>Title Clear NA</strong>, <strong>GIDC / State Industrial Estates</strong>, and <strong>Section 50C</strong> tax obligations across all Indian states.
                        </p>
                    </div>

                    {/* State Selector */}
                    <div className="bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20">
                        <label className="text-[10px] uppercase font-bold text-slate-300 block mb-1">State / UT</label>
                        <select
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="bg-slate-800 text-white font-bold text-xs rounded-xl px-3 py-2 border border-slate-700 outline-none focus:ring-2 focus:ring-emerald-400"
                        >
                            {POPULAR_STATES.map((st) => (
                                <option key={st} value={st}>{st}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Land Classification Tabs */}
                <div className="mt-6 flex flex-wrap gap-2">
                    {[
                        { code: 'NA_RESIDENTIAL', label: '🏡 NA Residential (Title Clear)', badge: 'R1/R2 Zone' },
                        { code: 'KHETI_AGRICULTURAL', label: '🌾 Kheti / Agricultural', badge: 'Sec 63 Required' },
                        { code: 'GIDC_INDUSTRIAL', label: '🏭 GIDC / Industrial Zone', badge: 'IDC Estate' },
                        { code: 'NA_COMMERCIAL', label: '🏢 NA Commercial', badge: 'High FSI' },
                        { code: 'NAVI_SHARAT_RESTRICTED', label: '📜 Navi Sharat', badge: 'New Tenure' },
                    ].map((tab) => (
                        <button
                            key={tab.code}
                            type="button"
                            onClick={() => {
                                setClassification(tab.code);
                                if (tab.code === 'GIDC_INDUSTRIAL') setIsIndustrial(true);
                            }}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                                classification === tab.code
                                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 ring-2 ring-emerald-300'
                                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                            }`}
                        >
                            <span>{tab.label}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/30 font-normal">
                                {tab.badge}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Interactive Controls & Results Grid */}
            <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Inputs Column (5 Cols) */}
                <div className="lg:col-span-5 space-y-5">
                    {/* Location Inputs */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">City / District</label>
                            <input
                                type="text"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                                placeholder="e.g. Ahmedabad, Pune"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">Locality / Taluka</label>
                            <input
                                type="text"
                                value={locality}
                                onChange={(e) => setLocality(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                                placeholder="e.g. Sanand, Hinjawadi"
                            />
                        </div>
                    </div>

                    {/* Area & Unit Selector */}
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                        <label className="text-xs font-bold text-slate-700 block mb-2">Plot / Land Area</label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                min="1"
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                className="w-1/2 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-black text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                            />
                            <select
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                                className="w-1/2 bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                                <option value="SQYD_VAAR">Vaar / Sq.Yard (9 Sq.Ft)</option>
                                <option value="SQFT">Square Feet (Sq.Ft)</option>
                                <option value="GUNTHA">Guntha (1,089 Sq.Ft)</option>
                                <option value="VIGHA_GUJ">Gujarat Vigha (16 Gunthas)</option>
                                <option value="VIGHA_STD">Standard Bigha (27,225 Sq.Ft)</option>
                                <option value="ACRE">Acre (43,560 Sq.Ft)</option>
                                <option value="HECTARE">Hectare (10,000 Sq.Mt)</option>
                                <option value="CENT">Cent (435.6 Sq.Ft)</option>
                                <option value="KANAL">Kanal (5,445 Sq.Ft)</option>
                            </select>
                        </div>
                    </div>

                    {/* Asking Price / Total Consideration */}
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <label className="text-xs font-bold text-slate-700">Total Land Asking Price (₹)</label>
                            <span className="text-[11px] font-mono text-emerald-700 font-bold">
                                {formatInr(askingPrice)}
                            </span>
                        </div>
                        <input
                            type="number"
                            min="0"
                            step="50000"
                            value={askingPrice}
                            onChange={(e) => setAskingPrice(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                    </div>

                    {/* Buyer Gender Concession */}
                    <div>
                        <label className="text-xs font-bold text-slate-700 block mb-2">Buyer Registration Category</label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { key: 'female', label: '👩 Female Owner', note: 'Discounted Stamp Duty' },
                                { key: 'male', label: '👨 Male Owner', note: 'Standard Rate' },
                                { key: 'all', label: '👥 Joint / Corp', note: 'General Rate' },
                            ].map((g) => (
                                <button
                                    key={g.key}
                                    type="button"
                                    onClick={() => setGender(g.key)}
                                    className={`p-2.5 rounded-xl border text-center transition-all ${
                                        gender === g.key
                                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-300 font-bold'
                                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="text-xs font-bold">{g.label}</div>
                                    <div className="text-[9px] text-slate-500 mt-0.5">{g.note}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* GIDC / Industrial Zone Specifics (if selected) */}
                    {(classification === 'GIDC_INDUSTRIAL' || isIndustrial) && (
                        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1.5">
                                <span>🏭</span> Industrial Estate Name
                            </div>
                            <input
                                type="text"
                                value={industrialEstate}
                                onChange={(e) => setIndustrialEstate(e.target.value)}
                                placeholder="e.g. Sanand GIDC Phase II, Hinjawadi MIDC"
                                className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
                            />
                            <p className="text-[10px] text-amber-700 mt-1">
                                Sub-lease transfer fee (~1.5%–2%) and pollution clearance requirements will be included.
                            </p>
                        </div>
                    )}
                </div>

                {/* Outputs & Statutory Valuation Breakdown (7 Cols) */}
                <div className="lg:col-span-7 space-y-6">
                    {result ? (
                        <>
                            {/* Valuation Summary Card */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Normalized Area</span>
                                    <div className="text-base font-black text-slate-900 mt-0.5">
                                        {Number(result.base_sqft).toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">Sq.Ft</span>
                                    </div>
                                    <div className="text-[11px] text-emerald-700 font-bold mt-1">
                                        ≈ {(result.base_sqft / 9).toFixed(1)} Vaar / Sq.Yd
                                    </div>
                                </div>

                                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Govt {result.state_nomenclature}</span>
                                    <div className="text-base font-black text-slate-900 mt-0.5">
                                        {formatInr(result.govt_total_valuation)}
                                    </div>
                                    <div className="text-[11px] text-slate-500 mt-1">
                                        Rate: ₹ {result.govt_jantri_rate_sqft} / Sq.Ft
                                    </div>
                                </div>

                                <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200 col-span-2 sm:col-span-1">
                                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Tax Assessment Base</span>
                                    <div className="text-base font-black text-emerald-950 mt-0.5">
                                        {formatInr(result.taxable_assessment_base)}
                                    </div>
                                    <div className="text-[10px] text-emerald-700 mt-1">
                                        Sec 50C: Max(Asking, Govt)
                                    </div>
                                </div>
                            </div>

                            {/* Section 50C Notice */}
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2">
                                <span className="text-base mt-0.5">⚖️</span>
                                <div>
                                    <strong>Statutory Tax Assessment Rule (Section 50C):</strong>
                                    <p className="text-[11px] text-blue-800 mt-0.5">
                                        {result.legal_taxation.rule_summary}
                                    </p>
                                </div>
                            </div>

                            {/* Statutory Taxes Breakdown */}
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex justify-between items-center">
                                    <span>Statutory Registration & Duties</span>
                                    {result.legal_taxation.has_female_concession && (
                                        <span className="text-[10px] bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full font-bold">
                                            👩 Female Buyer Concession Applied
                                        </span>
                                    )}
                                </h4>

                                <div className="divide-y divide-slate-200 text-xs">
                                    <div className="py-2 flex justify-between">
                                        <span className="text-slate-600">Applicable Stamp Duty ({result.legal_taxation.stamp_duty_pct}%):</span>
                                        <strong className="text-slate-900">{formatInr(result.legal_taxation.stamp_duty_amount)}</strong>
                                    </div>

                                    {result.legal_taxation.cess_amount > 0 && (
                                        <div className="py-2 flex justify-between">
                                            <span className="text-slate-600">Local Body / Urban Cess ({result.legal_taxation.cess_pct}%):</span>
                                            <strong className="text-slate-900">{formatInr(result.legal_taxation.cess_amount)}</strong>
                                        </div>
                                    )}

                                    <div className="py-2 flex justify-between">
                                        <span className="text-slate-600">Registration Fee ({result.legal_taxation.registration_fee_pct}%):</span>
                                        <strong className="text-slate-900">{formatInr(result.legal_taxation.registration_fee_amount)}</strong>
                                    </div>

                                    {result.statutory_addons.amount > 0 && (
                                        <div className="py-2 flex justify-between bg-amber-50/50 px-2 rounded-lg">
                                            <div>
                                                <span className="font-bold text-amber-900">{result.statutory_addons.fee_name}:</span>
                                                <p className="text-[10px] text-amber-700">{result.statutory_addons.description}</p>
                                            </div>
                                            <strong className="text-amber-950 font-mono text-sm ml-2">
                                                {formatInr(result.statutory_addons.amount)}
                                            </strong>
                                        </div>
                                    )}

                                    <div className="py-3 flex justify-between font-black text-sm text-slate-900 bg-emerald-100/60 px-3 rounded-xl mt-2">
                                        <span>Total Estimated Acquisition Outlay:</span>
                                        <span className="text-emerald-900 font-mono text-base">
                                            {formatInr(result.acquisition_summary.total_acquisition_outlay)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Regulatory Compliance & Classification Advisory */}
                            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-1.5">
                                <div className="flex items-center gap-2 text-xs font-black text-emerald-950">
                                    <span>📜</span>
                                    <span>{result.classification_title} Compliance</span>
                                </div>
                                <p className="text-xs text-emerald-800 leading-relaxed">
                                    {result.regulatory_compliance}
                                </p>
                                <div className="pt-2 text-[10px] text-emerald-700 flex justify-between">
                                    <span>Authority: {result.legal_taxation.governing_authority}</span>
                                    <span>Act: {result.legal_taxation.legal_section}</span>
                                </div>
                            </div>

                            {/* All Indian Units Conversion Table */}
                            {result.converted_units && (
                                <div className="border border-slate-200 rounded-2xl p-4">
                                    <h5 className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-2">
                                        Converted Land Area across Indian Standards
                                    </h5>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                        <div className="p-2 bg-slate-50 rounded-xl">
                                            <span className="text-[10px] text-slate-400 block">Vaar (Sq.Yd)</span>
                                            <strong className="text-slate-800 font-mono">{result.converted_units.SQYD_VAAR?.formatted_area}</strong>
                                        </div>
                                        <div className="p-2 bg-slate-50 rounded-xl">
                                            <span className="text-[10px] text-slate-400 block">Guntha</span>
                                            <strong className="text-slate-800 font-mono">{result.converted_units.GUNTHA?.formatted_area}</strong>
                                        </div>
                                        <div className="p-2 bg-slate-50 rounded-xl">
                                            <span className="text-[10px] text-slate-400 block">Gujarat Vigha</span>
                                            <strong className="text-slate-800 font-mono">{result.converted_units.VIGHA_GUJ?.formatted_area}</strong>
                                        </div>
                                        <div className="p-2 bg-slate-50 rounded-xl">
                                            <span className="text-[10px] text-slate-400 block">Acre</span>
                                            <strong className="text-slate-800 font-mono">{result.converted_units.ACRE?.formatted_area}</strong>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="p-12 text-center text-slate-400">
                            Enter plot details to compute Hyperlocal Land & Jantri Valuation.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
