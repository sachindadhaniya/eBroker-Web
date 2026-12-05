import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * Next-Gen Property Valuation & Investment Insights Card (AVM)
 * Displays automated market valuation, confidence range, Registered Sale Deed comps,
 * explainable SHAP drivers, 12-month price trend, rental yields, and 5-year growth forecasts.
 */
export default function PropertyValuationCard({ propertyId, askingPrice, city }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('valuation'); // 'valuation' | 'rental' | 'forecast'

    useEffect(() => {
        if (!propertyId) return;
        let isMounted = true;
        setLoading(true);

        fetch(`${getApiBaseUrl()}/v1/properties/${propertyId}/valuation`)
            .then(res => (res.ok ? res.json() : null))
            .then(json => {
                if (isMounted && json && json.status === 'success') {
                    setData(json);
                } else if (isMounted) {
                    setData(null);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setData(null);
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => { isMounted = false; };
    }, [propertyId, askingPrice]);

    const formatCurrency = (num) => {
        if (!num) return '₹0';
        return '₹' + Number(num).toLocaleString('en-IN');
    };

    if (loading) {
        return (
            <div className="bg-card rounded-2xl p-6 shadow-card border border-border animate-pulse my-6">
                <div className="h-6 bg-muted rounded-xl w-1/3 mb-4"></div>
                <div className="h-10 bg-muted rounded-xl w-2/3 mb-6"></div>
                <div className="h-20 bg-muted rounded-xl"></div>
            </div>
        );
    }

    if (!data || !data.avm) return null;

    return (
        <div className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 shadow-card border border-border my-6 transition-all hover:shadow-card-hover">
            {/* Header & Deal Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-primary/10 text-primary font-bold text-xs">
                            AI
                        </span>
                        <h3 className="text-xl font-bold text-foreground tracking-tight">
                            Square29 Smart Valuation (AVM)
                        </h3>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                        Algorithmic market appraisal powered by locality transaction comps
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <span 
                        className="px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide"
                        style={{ backgroundColor: `${data.avm.deal_color}15`, color: data.avm.deal_color }}
                    >
                        ● {data.avm.deal_label}
                    </span>
                    <span className="text-xs bg-muted text-foreground px-2.5 py-1.5 rounded-full font-medium">
                        {data.avm.confidence_score}% Confidence
                    </span>
                </div>
            </div>

            {/* Metric Tabs */}
            <div className="flex gap-2 my-5 border-b border-border pb-2">
                <button
                    type="button"
                    onClick={() => setActiveTab('valuation')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        activeTab === 'valuation'
                            ? 'bg-primary text-primary-foreground shadow-soft-sm'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                >
                    Market Value
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('rental')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        activeTab === 'rental'
                            ? 'bg-primary text-primary-foreground shadow-soft-sm'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                >
                    Rental Yield
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('forecast')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        activeTab === 'forecast'
                            ? 'bg-primary text-primary-foreground shadow-soft-sm'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                >
                    5-Yr Growth Forecast
                </button>
            </div>

            {/* Tab 1: Market Valuation */}
            {activeTab === 'valuation' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-info-soft p-5 rounded-xl border border-info/20">
                        <div>
                            <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Estimated Fair Value</span>
                            <div className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">
                                {formatCurrency(data.avm.estimated_value)}
                            </div>
                        </div>
                        <div>
                            <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Estimated Range</span>
                            <div className="text-base sm:text-lg font-bold text-foreground mt-1">
                                {formatCurrency(data.avm.low_range)} - {formatCurrency(data.avm.high_range)}
                            </div>
                        </div>
                        <div>
                            <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Est. Rate / Sq.Ft</span>
                            <div className="text-base sm:text-lg font-bold text-foreground mt-1">
                                ₹{Number(data.avm.estimated_rate_sqft || 0).toLocaleString('en-IN')} / sq.ft
                            </div>
                        </div>
                    </div>

                    {data.registered_deed_comps && (
                        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-success-soft border border-success/30 text-xs text-success">
                            <span className="font-bold">
                                Registered Sub-Registrar Deed Comps: {data.registered_deed_comps.count || 0}
                            </span>
                            {data.registered_deed_comps.median_rate_sqft && (
                                <span className="font-mono font-bold">
                                    Median Registered Rate: ₹{Number(data.registered_deed_comps.median_rate_sqft).toLocaleString('en-IN')}/sq.ft
                                </span>
                            )}
                        </div>
                    )}

                    {Array.isArray(data.valuation_drivers) && data.valuation_drivers.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Explainable Valuation Drivers (SHAP Factors)
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {data.valuation_drivers.map((drv, idx) => (
                                    <div key={idx} className="p-3 rounded-xl border border-border bg-muted/40 text-xs flex items-center justify-between gap-2">
                                        <div>
                                            <div className="font-bold text-foreground">{drv.factor}</div>
                                            <div className="text-[11px] text-muted-foreground">{drv.note}</div>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded-full font-bold whitespace-nowrap ${
                                            drv.direction === 'positive'
                                                ? 'bg-success-soft text-success'
                                                : 'bg-warning-soft text-warning'
                                        }`}>
                                            {drv.impact_pct >= 0 ? `+${drv.impact_pct}%` : `${drv.impact_pct}%`}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {Array.isArray(data.historical_12m_trend) && data.historical_12m_trend.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                12-Month Locality Rate Trend (₹ / Sq.Ft)
                            </h4>
                            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 text-[11px]">
                                {data.historical_12m_trend.slice(-6).map((pt, idx) => (
                                    <div key={idx} className="p-2 rounded-xl bg-muted/40 border border-border text-center">
                                        <div className="text-muted-foreground">{pt.month}</div>
                                        <div className="font-bold text-foreground">₹{Number(pt.rate_sqft).toLocaleString('en-IN')}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <p className="text-xs text-muted-foreground italic">
                        * Based on micro-market price movements, registered sale deeds, carpet area layout, and building condition.
                    </p>
                </div>
            )}

            {/* Tab 2: Rental Yield */}
            {activeTab === 'rental' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-success-soft p-5 rounded-xl border border-success/20">
                    <div>
                        <span className="text-xs uppercase tracking-wider text-success font-semibold">Expected Rental Yield</span>
                        <div className="text-2xl sm:text-3xl font-extrabold text-success mt-1">
                            {data.rental_metrics.annual_yield_pct}% <span className="text-sm font-normal text-muted-foreground">p.a.</span>
                        </div>
                    </div>
                    <div>
                        <span className="text-xs uppercase tracking-wider text-success font-semibold">Estimated Monthly Rent</span>
                        <div className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                            {formatCurrency(data.rental_metrics.estimated_monthly_rent)} <span className="text-xs font-normal text-muted-foreground">/ mo</span>
                        </div>
                    </div>
                    <div>
                        <span className="text-xs uppercase tracking-wider text-success font-semibold">Estimated Annual Cashflow</span>
                        <div className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                            {formatCurrency(data.rental_metrics.estimated_annual_rent)} <span className="text-xs font-normal text-muted-foreground">/ yr</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Tab 3: Growth Forecast */}
            {activeTab === 'forecast' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-info-soft p-5 rounded-xl border border-info/20">
                    <div>
                        <span className="text-xs uppercase tracking-wider text-info font-semibold">Projected 5-Yr Appreciation</span>
                        <div className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">
                            +{data.investment_forecast.cagr_appreciation_pct}% <span className="text-sm font-normal text-muted-foreground">CAGR</span>
                        </div>
                    </div>
                    <div>
                        <span className="text-xs uppercase tracking-wider text-info font-semibold">Projected 2031 Value</span>
                        <div className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                            {formatCurrency(data.investment_forecast.projected_5yr_value)}
                        </div>
                    </div>
                    <div>
                        <span className="text-xs uppercase tracking-wider text-info font-semibold">Projected Capital Gain</span>
                        <div className="text-xl sm:text-2xl font-bold text-success mt-1">
                            +{formatCurrency(data.investment_forecast.projected_5yr_gain)}
                        </div>
                    </div>

                    {Array.isArray(data.historical_5yr_quarterly_trend) && data.historical_5yr_quarterly_trend.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-info/20 col-span-1 md:col-span-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-2">
                                5-Year Historical Quarterly Rate Appreciation (₹ / Sq.Ft)
                            </h4>
                            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 gap-1.5 text-[10px]">
                                {data.historical_5yr_quarterly_trend.slice(-10).map((qtr, idx) => (
                                    <div key={idx} className="p-1.5 rounded-xl bg-card border border-border text-center shadow-soft-xs">
                                        <div className="text-primary font-medium">{qtr.quarter}</div>
                                        <div className="font-bold text-foreground">₹{Number(qtr.rate_sqft).toLocaleString('en-IN')}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

