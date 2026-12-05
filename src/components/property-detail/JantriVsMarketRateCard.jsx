'use client';

import React, { useState, useEffect } from 'react';
import { getHybridStateValuationApi } from '../../api/apiRoutes';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * JantriVsMarketRateCard - Pan-India Hybrid AVM + State Circle Rate / Jantri / Ready Reckoner Benchmark
 * Adapts dynamically across all 28 States & 8 UTs (Gujarat Jantri, Maharashtra Ready Reckoner,
 * Karnataka Guidance Value, Delhi/UP Circle Rate, Tamil Nadu Guideline Value, etc.)
 */
const JantriVsMarketRateCard = ({
    city = 'Ahmedabad',
    locality = 'Bodakdev',
    askingPrice = 7500000,
    areaSqft = 1000,
    propertyType = 'RESIDENTIAL_FLAT',
    state = 'Gujarat',
    propertyId = null
}) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [gender, setGender] = useState('all'); // all, female, male

    useEffect(() => {
        const fetchComparison = async () => {
            setLoading(true);
            try {
                const params = {
                    city,
                    locality,
                    asking_price: askingPrice,
                    area_sqft: areaSqft,
                    property_type: propertyType,
                    state,
                    buyer_gender: gender
                };
                if (propertyId) {
                    params.property_id = propertyId;
                }

                let comparison = null;
                try {
                    const res = await getHybridStateValuationApi(params);
                    if (!res.error && res.comparison) {
                        comparison = res.comparison;
                    }
                } catch {
                    const q = new URLSearchParams(params).toString();
                    const raw = await fetch(`${getApiBaseUrl()}/v1/valuation/hybrid-state-valuation?${q}`);
                    const json = await raw.json();
                    if (!json.error && json.comparison) {
                        comparison = json.comparison;
                    }
                }

                if (comparison) {
                    setData(comparison);
                }
            } catch (err) {
                console.error('Failed to load Pan-India Hybrid valuation:', err);
            } finally {
                setLoading(false);
            }
        };

        if ((askingPrice && areaSqft) || propertyId) {
            fetchComparison();
        }
    }, [city, locality, askingPrice, areaSqft, propertyType, state, propertyId, gender]);

    if (loading && !data) {
        return (
            <div className="bg-card rounded-2xl p-5 border border-border shadow-card animate-pulse">
                <div className="h-4 bg-muted rounded w-1/3 mb-4"></div>
                <div className="h-10 bg-muted rounded mb-2"></div>
            </div>
        );
    }

    if (!data) return null;

    const rateName = data.state_nomenclature || 'Govt Circle Rate';
    const stateName = data.state || state;
    const isBargain = data.indicator === 'NEAR_GOVT_RATE_BARGAIN' || data.indicator === 'NEAR_JANTRI_BARGAIN';
    const isFair = data.indicator === 'FAIR_MARKET';

    return (
        <div className="bg-card rounded-2xl shadow-card border border-border overflow-hidden my-4">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 px-5 py-4 text-white flex justify-between items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-sm shrink-0">
                        🏛️
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-white">
                            Hybrid AVM & State {rateName} Benchmark
                        </h4>
                        <p className="text-[11px] text-blue-200">
                            {locality}, {city} • {stateName} State Revenue Benchmark
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        isBargain
                            ? 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30'
                            : isFair
                            ? 'bg-blue-400/20 text-blue-300 border-blue-400/30'
                            : 'bg-amber-400/20 text-amber-300 border-amber-400/30'
                    }`}>
                        {data.indicator_label}
                    </span>
                </div>
            </div>

            {/* Buyer Gender Concession Selector */}
            <div className="bg-muted/50 border-b border-border px-5 py-2.5 flex flex-wrap justify-between items-center gap-2 text-xs">
                <span className="text-muted-foreground font-medium">Buyer Registration Category:</span>
                <div className="flex flex-wrap gap-1.5">
                    {[
                        { id: 'all', label: 'General / Joint' },
                        { id: 'female', label: '👩 Female Buyer (Concession)' },
                        { id: 'male', label: '👨 Male Buyer' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setGender(tab.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                gender === tab.id
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'bg-background text-foreground border border-border hover:bg-accent'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Price Grid */}
            <div className="p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-border">
                    <div className="bg-blue-500/10 p-3.5 rounded-xl border border-blue-500/25">
                        <span className="text-[11px] font-medium text-blue-700 dark:text-blue-300 uppercase tracking-wide block">
                            Market Asking Rate
                        </span>
                        <p className="text-xl font-black text-foreground mt-0.5">
                            ₹ {Number(data.market_rate_sqft).toLocaleString('en-IN')}
                            <span className="text-xs font-normal text-muted-foreground"> / Sq.Ft</span>
                        </p>
                        <span className="text-[11px] text-blue-700 dark:text-blue-300 font-semibold block mt-1">
                            Asking: ₹ {Number(data.asking_price).toLocaleString('en-IN')}
                        </span>
                        {data.avm_model && (
                            <span className="text-[10px] text-muted-foreground mt-1 block">
                                AVM Fair Band: ₹ {Number(data.avm_model.valuation_range_low).toLocaleString('en-IN')} - ₹ {Number(data.avm_model.valuation_range_high).toLocaleString('en-IN')}
                            </span>
                        )}
                    </div>

                    <div className="bg-amber-500/10 p-3.5 rounded-xl border border-amber-500/25">
                        <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300 uppercase tracking-wide block">
                            State Govt {rateName}
                        </span>
                        <p className="text-xl font-black text-foreground mt-0.5">
                            ₹ {Number(data.govt_benchmark_rate_sqft || data.govt_jantri_rate_sqft).toLocaleString('en-IN')}
                            <span className="text-xs font-normal text-muted-foreground"> / Sq.Ft</span>
                        </p>
                        <span className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold block mt-1">
                            Min Registry Base: ₹ {Number(data.govt_total_valuation || data.jantri_total_valuation).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-muted-foreground mt-1 block">
                            Variance: {data.variance_pct > 0 ? `+${data.variance_pct}%` : `${data.variance_pct}%`} vs Govt Base
                        </span>
                    </div>
                </div>

                {/* Investment Yield & EMI Metrics Row */}
                {data.investment_metrics && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 my-3 text-center">
                        <div className="p-2.5 bg-background rounded-xl border border-border">
                            <span className="text-[10px] text-muted-foreground uppercase block">Gross Rental Yield</span>
                            <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400">{data.investment_metrics.gross_rental_yield_pct}% p.a.</span>
                        </div>
                        <div className="p-2.5 bg-background rounded-xl border border-border">
                            <span className="text-[10px] text-muted-foreground uppercase block">Est. Monthly Rent</span>
                            <span className="font-bold text-xs text-foreground">₹ {Number(data.investment_metrics.est_monthly_rental).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="p-2.5 bg-background rounded-xl border border-border">
                            <span className="text-[10px] text-muted-foreground uppercase block">Est. Home Loan EMI</span>
                            <span className="font-bold text-xs text-foreground">₹ {Number(data.investment_metrics.est_monthly_emi).toLocaleString('en-IN')}/mo</span>
                        </div>
                    </div>
                )}

                {/* NRI Multi-Currency Conversion Row */}
                {data.nri_currency_rates_sqft && (
                    <div className="py-2.5 px-3 bg-muted/50 border border-border rounded-xl flex items-center justify-between text-xs my-2">
                        <span className="font-semibold text-muted-foreground flex items-center gap-1">
                            <span>🌐</span> NRI Global Rates:
                        </span>
                        <div className="flex gap-3 font-bold text-foreground">
                            <span>USD: {data.nri_currency_rates_sqft.USD}</span>
                            <span>•</span>
                            <span>AED: {data.nri_currency_rates_sqft.AED}</span>
                        </div>
                    </div>
                )}

                {/* Statutory Stamp Duty Explainer */}
                {data.statutory_taxation && (
                    <div className="mt-3 p-3.5 bg-background border border-border rounded-xl text-xs text-muted-foreground space-y-1">
                        <div className="flex justify-between font-medium">
                            <span>Taxable Assessment Base:</span>
                            <strong className="text-foreground">₹ {Number(data.statutory_taxation.taxable_base_amount).toLocaleString('en-IN')}</strong>
                        </div>
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                            <span>Applicable Stamp Duty ({data.statutory_taxation.stamp_duty_pct}%):</span>
                            <span>₹ {Number(data.statutory_taxation.stamp_duty_amount).toLocaleString('en-IN')}</span>
                        </div>
                        {data.statutory_taxation.cess_amount > 0 && (
                            <div className="flex justify-between text-[11px] text-muted-foreground">
                                <span>Urban / Metro Cess ({data.statutory_taxation.cess_pct}%):</span>
                                <span>₹ {Number(data.statutory_taxation.cess_amount).toLocaleString('en-IN')}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                            <span>Registration Fee ({data.statutory_taxation.registration_fee_pct}%):</span>
                            <span>₹ {Number(data.statutory_taxation.registration_fee).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="pt-1.5 border-t border-border flex justify-between font-bold text-foreground">
                            <span>Total Govt Registry & Taxes:</span>
                            <span className="text-primary">₹ {Number(data.statutory_taxation.total_govt_duty).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-[10px] text-muted-foreground pt-1">
                            Govt Authority: {data.statutory_taxation.governing_authority} • {data.statutory_taxation.legal_section}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default JantriVsMarketRateCard;
