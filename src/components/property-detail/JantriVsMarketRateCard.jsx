'use client';

import React, { useState, useEffect } from 'react';

/**
 * JantriVsMarketRateCard - Official Government Jantri / Circle Rate vs Market Asking Rate
 * Renders on Property, Plot, and Locality pages with Section 32A Stamp Duty rules
 * and multi-currency rates for NRI investors.
 */
const JantriVsMarketRateCard = ({
    city = 'Ahmedabad',
    locality = 'Bodakdev',
    askingPrice = 7500000,
    areaSqft = 1000,
    propertyType = 'RESIDENTIAL_FLAT'
}) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchComparison = async () => {
            try {
                const res = await fetch(`/api/v1/valuation/jantri-comparison?city=${encodeURIComponent(city)}&locality=${encodeURIComponent(locality)}&asking_price=${askingPrice}&area_sqft=${areaSqft}&property_type=${propertyType}`);
                const json = await res.json();
                if (!json.error && json.comparison) {
                    setData(json.comparison);
                }
            } catch (err) {
                console.error('Failed to load Jantri comparison:', err);
            } finally {
                setLoading(false);
            }
        };

        if (askingPrice && areaSqft) {
            fetchComparison();
        }
    }, [city, locality, askingPrice, areaSqft, propertyType]);

    if (loading) {
        return (
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="h-10 bg-gray-100 rounded mb-2"></div>
            </div>
        );
    }

    if (!data) return null;

    const isNearJantri = data.indicator === 'NEAR_JANTRI_BARGAIN';
    const isFair = data.indicator === 'FAIR_MARKET';

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden my-4">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 px-5 py-4 text-white flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-sm">
                        🏛️
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-white">
                            Official Government Jantri vs. Market Rate
                        </h4>
                        <p className="text-[11px] text-blue-200">
                            {locality}, {city} • Revenue Department Benchmark
                        </p>
                    </div>
                </div>

                <div>
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        isNearJantri 
                            ? 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30' 
                            : isFair 
                            ? 'bg-blue-400/20 text-blue-300 border-blue-400/30' 
                            : 'bg-amber-400/20 text-amber-300 border-amber-400/30'
                    }`}>
                        {data.indicator_label}
                    </span>
                </div>
            </div>

            {/* Price Grid */}
            <div className="p-5">
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-100">
                    <div className="bg-blue-50/60 p-3.5 rounded-xl border border-blue-100">
                        <span className="text-[11px] font-medium text-blue-800 uppercase tracking-wide block">
                            Market Asking Rate
                        </span>
                        <p className="text-xl font-black text-blue-950 mt-0.5">
                            ₹ {Number(data.market_rate_sqft).toLocaleString('en-IN')}
                            <span className="text-xs font-normal text-gray-500"> / Sq.Ft</span>
                        </p>
                        <span className="text-[11px] text-blue-700 font-semibold block mt-1">
                            Total: ₹ {Number(data.asking_price).toLocaleString('en-IN')}
                        </span>
                    </div>

                    <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-100">
                        <span className="text-[11px] font-medium text-amber-800 uppercase tracking-wide block">
                            Govt. Jantri Base Rate
                        </span>
                        <p className="text-xl font-black text-amber-950 mt-0.5">
                            ₹ {Number(data.govt_jantri_rate_sqft).toLocaleString('en-IN')}
                            <span className="text-xs font-normal text-gray-500"> / Sq.Ft</span>
                        </p>
                        <span className="text-[11px] text-amber-700 font-semibold block mt-1">
                            Minimum: ₹ {Number(data.jantri_total_valuation).toLocaleString('en-IN')}
                        </span>
                    </div>
                </div>

                {/* NRI Multi-Currency Conversion Row */}
                {data.nri_currency_rates_sqft && (
                    <div className="mt-3 py-2 px-3 bg-gray-50 rounded-xl flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-600 flex items-center gap-1">
                            <span>🌐</span> NRI Global Rates:
                        </span>
                        <div className="flex gap-3 font-bold text-gray-800">
                            <span>USD: {data.nri_currency_rates_sqft.USD}</span>
                            <span>•</span>
                            <span>AED: {data.nri_currency_rates_sqft.AED}</span>
                        </div>
                    </div>
                )}

                {/* Statutory Stamp Duty Explainer */}
                <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1">
                    <div className="flex justify-between font-medium">
                        <span>Legal Taxable Base (Higher of Market vs Jantri):</span>
                        <strong className="text-slate-900">₹ {Number(data.legal_taxation.taxable_base_amount).toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Applicable Stamp Duty ({data.legal_taxation.stamp_duty_pct}%):</span>
                        <span>₹ {Number(data.legal_taxation.stamp_duty_amount).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Registration Fee ({data.legal_taxation.registration_fee_pct}%):</span>
                        <span>₹ {Number(data.legal_taxation.registration_fee).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                        <span>Est. Govt Registration & Duty:</span>
                        <span className="text-indigo-700">₹ {Number(data.legal_taxation.total_govt_duty).toLocaleString('en-IN')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JantriVsMarketRateCard;
