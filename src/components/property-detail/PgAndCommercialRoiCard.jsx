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
            <div style={{ padding: 16, backgroundColor: '#F9FAFB', borderRadius: 8, textAlign: 'center', color: '#9CA3AF', fontSize: 13 }}>
                Loading specialized property details...
            </div>
        );
    }

    if (!commercialData && !pgData) {
        return null; // Not a pre-leased commercial or PG listing
    }

    return (
        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', marginTop: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* VIEW 1: PRE-LEASED COMMERCIAL INVESTMENT ROI CARD */}
            {commercialData && (
                <div style={{ backgroundColor: '#FFF', border: '2px solid #10B981', borderRadius: 12, padding: 22, boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.1)' }}>
                    {/* Badge Pill Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                        <div>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', padding: '4px 12px', borderRadius: 20, marginBottom: 8 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }}></span>
                                <span style={{ fontSize: 12, fontWeight: 800, color: '#047857', letterSpacing: 0.5 }}>
                                    {commercialData.badge_text || `Pre-Leased ROI: ${commercialData.gross_rental_yield_pct}% | ${commercialData.tenant_brand_name}`}
                                </span>
                            </div>
                            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#111827' }}>
                                Pre-Leased Commercial Investment Analysis
                            </h3>
                            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>
                                Tenant: <strong>{commercialData.tenant_brand_name}</strong> ({commercialData.tenant_category}) • Lock-in: <strong>{commercialData.lock_in_period_months} Months</strong>
                            </p>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase' }}>Gross Rental Yield</div>
                            <div style={{ fontSize: 26, fontWeight: 900, color: '#059669' }}>
                                {commercialData.gross_rental_yield_pct}%
                            </div>
                        </div>
                    </div>

                    {/* KPI Metrics Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, backgroundColor: '#F8FAFC', padding: 14, borderRadius: 8, marginBottom: 16 }}>
                        <div>
                            <div style={{ fontSize: 11, color: '#6B7280' }}>Monthly Rent</div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B' }}>{formatINR(commercialData.monthly_rent)}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: 11, color: '#6B7280' }}>Annual Cashflow</div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B' }}>{formatINR(commercialData.annual_rent)}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: 11, color: '#6B7280' }}>Rent Escalation</div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: '#2563EB' }}>
                                +{commercialData.escalation_percentage}% every {commercialData.escalation_frequency_years} yrs
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: 11, color: '#6B7280' }}>ROI Payback</div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: '#7C3AED' }}>
                                ~{commercialData.payback_period_years} Years
                            </div>
                        </div>
                    </div>

                    {/* Toggle: 10-Year Cashflow Escalation Projection */}
                    <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: 12 }}>
                        <button
                            onClick={() => setActiveCashflowTab(!activeCashflowTab)}
                            style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: 0 }}
                        >
                            {activeCashflowTab ? '▼ Hide 10-Year Cashflow Escalation Schedule' : '▶ View 10-Year Lease Cashflow Escalation Schedule'}
                        </button>

                        {activeCashflowTab && commercialData.cashflow_projection && (
                            <div style={{ marginTop: 12, overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#F1F5F9', color: '#475569', textTransform: 'uppercase', fontSize: 11 }}>
                                            <th style={{ padding: '8px 10px' }}>Year</th>
                                            <th style={{ padding: '8px 10px' }}>Monthly Rent</th>
                                            <th style={{ padding: '8px 10px' }}>Annual Inflow</th>
                                            <th style={{ padding: '8px 10px' }}>Projected Yield</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {commercialData.cashflow_projection.map((row) => (
                                            <tr key={row.year} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                <td style={{ padding: '8px 10px', fontWeight: 600 }}>Year {row.year}</td>
                                                <td style={{ padding: '8px 10px' }}>{formatINR(row.monthly_rent)}</td>
                                                <td style={{ padding: '8px 10px', fontWeight: 700, color: '#0F172A' }}>{formatINR(row.annual_rental_income)}</td>
                                                <td style={{ padding: '8px 10px', color: '#059669', fontWeight: 700 }}>{row.projected_yield_pct}%</td>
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
                <div style={{ backgroundColor: '#FFF', border: '1px solid #E5E7EB', borderRadius: 12, padding: 22, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <div>
                            <span style={{ backgroundColor: '#FEF3C7', color: '#92400E', fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 12, textTransform: 'uppercase' }}>
                                🛏️ PG / Co-Living Accommodation
                            </span>
                            <h3 style={{ margin: '8px 0 2px', fontSize: 18, fontWeight: 800, color: '#111827' }}>
                                Bed Sharing Inventory & House Guidelines
                            </h3>
                            <p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>
                                Gender: <strong>{pgData.gender_preference?.replace('_', ' ')}</strong> • Total Available: <strong>{pgData.available_beds} Beds</strong>
                            </p>
                        </div>
                        {pgData.starting_bed_price && (
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase' }}>Beds Starting From</div>
                                <div style={{ fontSize: 22, fontWeight: 900, color: '#2563EB' }}>
                                    {formatINR(pgData.starting_bed_price)}<span style={{ fontSize: 12, fontWeight: 600, color: '#6B7280' }}>/mo</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Room Inventory Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 18 }}>
                        {(pgData.rooms || []).map((room) => (
                            <div key={room.id} style={{ border: '1px solid #E2E8F0', borderRadius: 8, padding: 14, backgroundColor: room.available_beds > 0 ? '#F8FAFC' : '#F1F5F9' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                    <span style={{ fontSize: 12, fontWeight: 800, color: '#0F172A' }}>
                                        {room.occupancy_type?.replace('_', ' ')} SHARING
                                    </span>
                                    <span style={{ fontSize: 11, padding: '2px 6px', borderRadius: 10, fontWeight: 700, backgroundColor: room.available_beds > 0 ? '#DCFCE7' : '#FEE2E2', color: room.available_beds > 0 ? '#15803D' : '#991B1B' }}>
                                        {room.available_beds > 0 ? `${room.available_beds} Left` : 'Full'}
                                    </span>
                                </div>
                                <div style={{ fontSize: 18, fontWeight: 800, color: '#1E293B', marginBottom: 6 }}>
                                    {formatINR(room.monthly_rent_per_bed)}<span style={{ fontSize: 11, fontWeight: 400, color: '#6B7280' }}>/bed</span>
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, fontSize: 10, color: '#64748B' }}>
                                    {room.has_air_conditioning && <span style={{ backgroundColor: '#E0F2FE', color: '#0369A1', padding: '2px 6px', borderRadius: 4 }}>AC</span>}
                                    {room.has_attached_washroom && <span style={{ backgroundColor: '#F1F5F9', padding: '2px 6px', borderRadius: 4 }}>Attached Bath</span>}
                                    {room.has_balcony && <span style={{ backgroundColor: '#F1F5F9', padding: '2px 6px', borderRadius: 4 }}>Balcony</span>}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Food Preferences & House Rules Highlights */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', padding: 14, borderRadius: 8, fontSize: 13 }}>
                        <div>
                            <div style={{ fontWeight: 700, color: '#92400E', marginBottom: 4 }}>🍲 Food & Meals</div>
                            <div style={{ color: '#78350F' }}>
                                Preference: <strong>{pgData.food_preference?.replace('_', ' ')}</strong>
                            </div>
                            <div style={{ color: '#78350F', fontSize: 12, marginTop: 2 }}>
                                Meals Included: {(pgData.meal_offerings || ['None']).join(', ')}
                            </div>
                        </div>

                        <div>
                            <div style={{ fontWeight: 700, color: '#92400E', marginBottom: 4 }}>⏱️ House Rules</div>
                            <div style={{ color: '#78350F' }}>
                                Curfew Time: <strong>{pgData.curfew_time || '10:30 PM'}</strong>
                            </div>
                            <div style={{ color: '#78350F', fontSize: 12, marginTop: 2 }}>
                                Notice: <strong>{pgData.notice_period_days} Days</strong> • Visitors: <strong>{pgData.visitor_policy?.replace('_', ' ')}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
