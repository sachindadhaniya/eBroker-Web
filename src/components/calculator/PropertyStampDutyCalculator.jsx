import React, { useState, useEffect } from 'react';

/**
 * Next-Gen State Stamp Duty & Registration Tax Breakdown Calculator
 * Instant localized computation for Gujarat, Maharashtra, Karnataka, Delhi, and Telangana.
 */
export default function PropertyStampDutyCalculator({ propertyPrice = 5000000, state = 'Gujarat' }) {
    const [price, setPrice] = useState(propertyPrice || 5000000);
    const [selectedState, setSelectedState] = useState(state || 'Gujarat');
    const [gender, setGender] = useState('male');
    const [isUnderConstruction, setIsUnderConstruction] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        setPrice(propertyPrice || 5000000);
    }, [propertyPrice]);

    useEffect(() => {
        const numPrice = Number(price) || 0;
        
        // Exact rule calculations
        const stateRules = {
            gujarat: { male: 4.90, female: 3.90, joint: 4.40, reg: 1.0, fixed: 300 },
            maharashtra: { male: 6.00, female: 5.00, joint: 5.50, reg: 1.0, fixed: 500 },
            karnataka: { male: 5.00, female: 5.00, joint: 5.00, reg: 1.0, fixed: 500 },
            delhi: { male: 6.00, female: 4.00, joint: 5.00, reg: 1.0, fixed: 200 },
            telangana: { male: 5.50, female: 5.50, joint: 5.50, reg: 0.5, fixed: 200 },
        };

        const rule = stateRules[selectedState.toLowerCase()] || stateRules.gujarat;
        const dutyPct = rule[gender] || rule.male;
        const stampAmount = Math.round((numPrice * (dutyPct / 100)) + rule.fixed);
        const regAmount = Math.round(numPrice * (rule.reg / 100));
        const gstPct = isUnderConstruction ? (numPrice <= 4500000 ? 1.0 : 5.0) : 0.0;
        const gstAmount = Math.round(numPrice * (gstPct / 100));
        const totalGovt = stampAmount + regAmount + gstAmount;

        setResult({
            property_value: numPrice,
            stamp_duty_pct: dutyPct,
            stamp_duty_amount: stampAmount,
            reg_pct: rule.reg,
            reg_amount: regAmount,
            gst_pct: gstPct,
            gst_amount: gstAmount,
            total_govt: totalGovt,
            total_acquisition: numPrice + totalGovt,
        });
    }, [price, selectedState, gender, isUnderConstruction]);

    const formatCurrency = (num) => '₹' + Number(num || 0).toLocaleString('en-IN');

    if (!result) return null;

    return (
        <div className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 shadow-card border border-border my-6">
            <div className="flex items-center gap-2 pb-5 border-b border-border">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                    ₹
                </span>
                <div>
                    <h3 className="text-xl font-bold text-foreground tracking-tight">
                        Stamp Duty & Govt Taxes Calculator
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Statutory registration charges & acquisition cost breakdown for {selectedState}
                    </p>
                </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 my-5">
                <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1">State</label>
                    <select
                        value={selectedState}
                        onChange={(e) => setSelectedState(e.target.value)}
                        className="w-full bg-background border border-input rounded-xl px-3 py-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <option value="Gujarat">Gujarat</option>
                        <option value="Maharashtra">Maharashtra</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Telangana">Telangana</option>
                    </select>
                </div>

                <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1">Buyer Ownership</label>
                    <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full bg-background border border-input rounded-xl px-3 py-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <option value="male">Male (Standard)</option>
                        <option value="female">Female (1% Concession in GJ/DL/MH)</option>
                        <option value="joint">Joint (Male + Female)</option>
                    </select>
                </div>

                <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1">Property Value (₹)</label>
                    <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                        className="w-full bg-background border border-input rounded-xl px-3 py-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                </div>

                <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1">Construction Status</label>
                    <select
                        value={isUnderConstruction ? 'under_construction' : 'ready'}
                        onChange={(e) => setIsUnderConstruction(e.target.value === 'under_construction')}
                        className="w-full bg-background border border-input rounded-xl px-3 py-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <option value="ready">Ready to Move (0% GST)</option>
                        <option value="under_construction">Under Construction (GST Applies)</option>
                    </select>
                </div>
            </div>

            {/* Results Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-muted/50 p-5 rounded-2xl border border-border">
                <div>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Stamp Duty ({result.stamp_duty_pct}%)</span>
                    <div className="text-lg font-bold text-foreground mt-0.5">{formatCurrency(result.stamp_duty_amount)}</div>
                </div>
                <div>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Registration ({result.reg_pct}%)</span>
                    <div className="text-lg font-bold text-foreground mt-0.5">{formatCurrency(result.reg_amount)}</div>
                </div>
                <div>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">GST ({result.gst_pct}%)</span>
                    <div className="text-lg font-bold text-foreground mt-0.5">{formatCurrency(result.gst_amount)}</div>
                </div>
                <div>
                    <span className="text-xs uppercase tracking-wider text-primary font-bold">Total Acquisition Cost</span>
                    <div className="text-xl font-extrabold text-primary mt-0.5">{formatCurrency(result.total_acquisition)}</div>
                </div>
            </div>
        </div>
    );
}

