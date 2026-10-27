'use client';

import React, { useState, useEffect } from 'react';

/**
 * BuyAbilityBadge - Live Personal Affordability Evaluator Badge
 * Badges:
 *  - 'Within Your Comfort Budget' (emerald, <= 40% FOIR)
 *  - 'Stretch Budget' (amber, <= 50% FOIR)
 *  - 'Above Budget Limit' (red, > 50% FOIR)
 */
const BuyAbilityBadge = ({ propertyPrice = 7500000, className = '' }) => {
    const [evaluation, setEvaluation] = useState(null);
    const [showPopover, setShowPopover] = useState(false);

    useEffect(() => {
        if (!propertyPrice) return;

        const evaluate = async () => {
            try {
                const res = await fetch('/api/v1/affordability/evaluate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ property_price: propertyPrice })
                });
                const data = await res.json();
                if (!data.error && data.evaluation) {
                    setEvaluation(data.evaluation);
                }
            } catch (err) {
                console.error('Failed to evaluate affordability:', err);
            }
        };

        evaluate();
    }, [propertyPrice]);

    if (!evaluation) return null;

    const isComfort = evaluation.status === 'COMFORT_BUDGET';
    const isStretch = evaluation.status === 'STRETCH_BUDGET';

    const colorClasses = isComfort
        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
        : isStretch
        ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
        : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100';

    return (
        <div className={`relative inline-block ${className}`}>
            <button
                type="button"
                onMouseEnter={() => setShowPopover(true)}
                onMouseLeave={() => setShowPopover(false)}
                onClick={() => setShowPopover(!showPopover)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black border shadow-xs transition flex items-center gap-1.5 ${colorClasses}`}
            >
                <span>{evaluation.icon}</span>
                <span>{evaluation.badge_label}</span>
                <span className="text-[9px] opacity-70">ℹ</span>
            </button>

            {/* Explainer Popover */}
            {showPopover && (
                <div className="absolute left-0 mt-1.5 w-64 p-3 bg-white rounded-xl shadow-xl border border-gray-100 text-xs z-50 space-y-1.5">
                    <div className="font-bold text-gray-900 flex items-center justify-between">
                        <span>BuyAbility Assessment</span>
                        <span className={isComfort ? 'text-emerald-700' : isStretch ? 'text-amber-700' : 'text-red-700'}>
                            {evaluation.icon}
                        </span>
                    </div>
                    <p className="text-[11px] text-gray-600 leading-snug">
                        {evaluation.description}
                    </p>
                    <div className="pt-1.5 border-t border-gray-100 text-[10px] space-y-0.5 text-gray-500">
                        <div className="flex justify-between">
                            <span>Your Comfort Ceiling:</span>
                            <strong className="text-gray-800">₹ {Number(evaluation.comfort_limit).toLocaleString('en-IN')}</strong>
                        </div>
                        <div className="flex justify-between">
                            <span>Your Stretch Ceiling:</span>
                            <strong className="text-gray-800">₹ {Number(evaluation.stretch_limit).toLocaleString('en-IN')}</strong>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BuyAbilityBadge;
