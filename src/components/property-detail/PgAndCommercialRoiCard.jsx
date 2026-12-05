import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * PgAndCommercialRoiCard — Domain D04 Specialized Listing Intelligence
 * - Pre-Leased Commercial ROI & 10-Year Cashflow Escalations
 * - PG / Co-Living Bed Inventory, Food Preferences & House Rules
 */
export default function PgAndCommercialRoiCard({ propertyId, propertyType = 'COMMERCIAL' }) {
    const [commercialData, setCommercialData] = useState(null);
    const [pgData, setPgData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeCashflowTab, setActiveCashflowTab] = useState(false);

    useEffect(() => {
        if (!propertyId) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                const apiBase = getApiBaseUrl();
                // Fetch Commercial ROI if applicable
                const commRes = await fetch(`${apiBase}/v1/properties/${propertyId}/commercial-roi`);
                if (commRes.ok) {
                    const json = await commRes.json();
                    if (!json.error) setCommercialData(json.data);
                }

                // Fetch PG Inventory if applicable
                const pgRes = await fetch(`${apiBase}/v1/properties/${propertyId}/pg-inventory`);
                if (pgRes.ok) {
                    const json = await pgRes.json();
                    if (!json.error) setPgData(json.data);
                }
            } catch (e) {
                console.error('Failed to load specialized property data:', e);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [propertyId]);

    const formatINR = (val) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
    };

    if (loading) {
        return (
            <div className="p-4 bg-card border border-border rounded-2xl text-center text-muted-foreground text-xs shadow-card animate-pulse">
                Loading specialized property details...
            </div>
        );
    }

    if (!commercialData && !pgData) {
        return null; // Not a pre-leased commercial or PG listing
    }

    return (
        <div className="mt-6 flex flex-col gap-5">
            {/* VIEW 1: PRE-LEASED COMMERCIAL INVESTMENT ROI CARD */}
            {commercialData && (
                <div className="bg-card border-2 border-emerald-500/60 rounded-2xl p-5 sm:p-6 shadow-card">
                    {/* Badge Pill Header */}
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                        <div>
                            <div className="inline-flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full mb-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 tracking-wide">
                                    {commercialData.badge_text || `Pre-Leased ROI: ${commercialData.gross_rental_yield_pct}% | ${commercialData.tenant_brand_name}`}
                                </span>
                            </div>
                            <h3 className="text-lg font-extrabold text-foreground">
                                Pre-Leased Commercial Investment Analysis
                            </h3>
                            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                                Tenant: <strong className="text-foreground">{commercialData.tenant_brand_name}</strong> ({commercialData.tenant_category}) • Lock-in: <strong className="text-foreground">{commercialData.lock_in_period_months} Months</strong>
                            </p>
                        </div>

                        <div className="sm:text-end">
                            <div className="text-[11px] text-muted-foreground uppercase font-semibold">Gross Rental Yield</div>
                            <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                                {commercialData.gross_rental_yield_pct}%
                            </div>
                        </div>
                    </div>

                    {/* KPI Metrics Row */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-muted/40 border border-border p-3.5 rounded-xl mb-4">
                        <div>
                            <div className="text-[11px] text-muted-foreground">Monthly Rent</div>
                            <div className="text-base font-extrabold text-foreground">{formatINR(commercialData.monthly_rent)}</div>
                        </div>
                        <div>
                            <div className="text-[11px] text-muted-foreground">Annual Cashflow</div>
                            <div className="text-base font-extrabold text-foreground">{formatINR(commercialData.annual_rent)}</div>
                        </div>
                        <div>
                            <div className="text-[11px] text-muted-foreground">Rent Escalation</div>
                            <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                                +{commercialData.escalation_percentage}% every {commercialData.escalation_frequency_years} yrs
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] text-muted-foreground">ROI Payback</div>
                            <div className="text-sm font-bold text-purple-600 dark:text-purple-400">
                                ~{commercialData.payback_period_years} Years
                            </div>
                        </div>
                    </div>

                    {/* Toggle: 10-Year Cashflow Escalation Projection */}
                    <div className="border-t border-border pt-3">
                        <button
                            type="button"
                            onClick={() => setActiveCashflowTab(!activeCashflowTab)}
                            className="text-primary text-xs sm:text-sm font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                        >
                            {activeCashflowTab ? '▼ Hide 10-Year Cashflow Escalation Schedule' : '▶ View 10-Year Lease Cashflow Escalation Schedule'}
                        </button>

                        {activeCashflowTab && commercialData.cashflow_projection && (
                            <div className="mt-3 overflow-x-auto">
                                <table className="w-full border-collapse text-xs text-start">
                                    <thead>
                                        <tr className="bg-muted text-muted-foreground uppercase text-[11px]">
                                            <th className="px-2.5 py-2 text-start">Year</th>
                                            <th className="px-2.5 py-2 text-start">Monthly Rent</th>
                                            <th className="px-2.5 py-2 text-start">Annual Inflow</th>
                                            <th className="px-2.5 py-2 text-start">Projected Yield</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {commercialData.cashflow_projection.map((row) => (
                                            <tr key={row.year} className="border-b border-border">
                                                <td className="px-2.5 py-2 font-semibold text-foreground">Year {row.year}</td>
                                                <td className="px-2.5 py-2 text-foreground">{formatINR(row.monthly_rent)}</td>
                                                <td className="px-2.5 py-2 font-bold text-foreground">{formatINR(row.annual_rental_income)}</td>
                                                <td className="px-2.5 py-2 text-emerald-600 dark:text-emerald-400 font-bold">{row.projected_yield_pct}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* VIEW 2: PG & CO-LIVING BED INVENTORY & HOUSE RULES CARD */}
            {pgData && (
                <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-card">
                    <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
                        <div>
                            <span className="inline-block bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[11px] font-extrabold px-2.5 py-1 rounded-full uppercase">
                                🛏️ PG / Co-Living Accommodation
                            </span>
                            <h3 className="mt-2 text-lg font-extrabold text-foreground">
                                Bed Sharing Inventory & House Guidelines
                            </h3>
                            <p className="text-xs sm:text-sm text-muted-foreground">
                                Gender: <strong className="text-foreground">{pgData.gender_preference?.replace('_', ' ')}</strong> • Total Available: <strong className="text-foreground">{pgData.available_beds} Beds</strong>
                            </p>
                        </div>
                        {pgData.starting_bed_price && (
                            <div className="sm:text-end">
                                <div className="text-[11px] text-muted-foreground uppercase font-semibold">Beds Starting From</div>
                                <div className="text-2xl font-black text-primary">
                                    {formatINR(pgData.starting_bed_price)}<span className="text-xs font-semibold text-muted-foreground">/mo</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Room Inventory Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                        {(pgData.rooms || []).map((room) => (
                            <div key={room.id} className={`border border-border rounded-xl p-3.5 ${room.available_beds > 0 ? 'bg-background' : 'bg-muted/60'}`}>
                                <div className="flex justify-between items-center mb-1.5">
                                    <span className="text-xs font-extrabold text-foreground">
                                        {room.occupancy_type?.replace('_', ' ')} SHARING
                                    </span>
                                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${room.available_beds > 0 ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-destructive/15 text-destructive'}`}>
                                        {room.available_beds > 0 ? `${room.available_beds} Left` : 'Full'}
                                    </span>
                                </div>
                                <div className="text-lg font-extrabold text-foreground mb-1.5">
                                    {formatINR(room.monthly_rent_per_bed)}<span className="text-[11px] font-normal text-muted-foreground">/bed</span>
                                </div>
                                <div className="flex flex-wrap gap-1 text-[10px] text-muted-foreground">
                                    {room.has_air_conditioning && <span className="bg-blue-500/15 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded">AC</span>}
                                    {room.has_attached_washroom && <span className="bg-muted px-1.5 py-0.5 rounded">Attached Bath</span>}
                                    {room.has_balcony && <span className="bg-muted px-1.5 py-0.5 rounded">Balcony</span>}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Food Preferences & House Rules Highlights */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-amber-500/10 border border-amber-500/25 p-3.5 rounded-xl text-xs sm:text-sm">
                        <div>
                            <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">🍲 Food & Meals</div>
                            <div className="text-foreground">
                                Preference: <strong>{pgData.food_preference?.replace('_', ' ')}</strong>
                            </div>
                            <div className="text-muted-foreground text-xs mt-0.5">
                                Meals Included: {(pgData.meal_offerings || ['None']).join(', ')}
                            </div>
                        </div>

                        <div>
                            <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">⏱️ House Rules</div>
                            <div className="text-foreground">
                                Curfew Time: <strong>{pgData.curfew_time || '10:30 PM'}</strong>
                            </div>
                            <div className="text-muted-foreground text-xs mt-0.5">
                                Notice: <strong className="text-foreground">{pgData.notice_period_days} Days</strong> • Visitors: <strong className="text-foreground">{pgData.visitor_policy?.replace('_', ' ')}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
