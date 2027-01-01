'use client';

import React, { useState, useEffect } from 'react';
import api from '@/api/axiosMiddleware';
import { useAuthStatus } from '@/hooks/useAuthStatus';

/**
 * BuyAbilityBadge - Live Personal Affordability Evaluator Badge
 * Badges:
 *  - 'Within Your Comfort Budget' (emerald, <= 40% FOIR)
 *  - 'Stretch Budget' (amber, <= 50% FOIR)
 *  - 'Above Budget Limit' (red, > 50% FOIR)
 */
const BuyAbilityBadge = ({ propertyPrice = 7500000, className = '' }) => {
    const isAuthenticated = useAuthStatus();
    const [evaluation, setEvaluation] = useState(null);
    const [showPopover, setShowPopover] = useState(false);

    useEffect(() => {
        if (!propertyPrice || !isAuthenticated) {
            setEvaluation(null);
            return;
        }

        const evaluate = async () => {
            try {
                const res = await api.post('v1/affordability/evaluate', { property_price: propertyPrice });
                const data = res.data || {};
                if (!data.error && data.evaluation) {
                    setEvaluation(data.evaluation);
                }
            } catch (err) {
                console.error('Failed to evaluate affordability:', err);
            }
        };

        evaluate();
    }, [propertyPrice, isAuthenticated]);

    if (!evaluation) return null;

    const isComfort = evaluation.status === 'COMFORT_BUDGET';
    const isStretch = evaluation.status === 'STRETCH_BUDGET';

    const colorClasses = isComfort
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
        : isStretch
        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
        : 'bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20';

    return (
        <div className={`relative inline-block ${className}`}>
            <button
                type="button"
                onMouseEnter={() => setShowPopover(true)}
                onMouseLeave={() => setShowPopover(false)}
                onClick={() => setShowPopover(!showPopover)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black border shadow-xs transition flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${colorClasses}`}
            >
                <span>{evaluation.icon}</span>
                <span>{evaluation.badge_label}</span>
                <span className="text-[9px] opacity-70">ℹ</span>
            </button>

            {/* Explainer Popover */}
            {showPopover && (
                <div className="absolute start-0 mt-1.5 w-64 p-3 bg-popover text-popover-foreground rounded-2xl shadow-card border border-border text-xs z-50 space-y-1.5">
                    <div className="font-bold text-foreground flex items-center justify-between">
                        <span>BuyAbility Assessment</span>
                        <span className={isComfort ? 'text-emerald-600 dark:text-emerald-400' : isStretch ? 'text-amber-600 dark:text-amber-400' : 'text-destructive'}>
                            {evaluation.icon}
                        </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-snug">
                        {evaluation.description}
                    </p>
                    <div className="pt-1.5 border-t border-border text-[10px] space-y-0.5 text-muted-foreground">
                        <div className="flex justify-between">
                            <span>Your Comfort Ceiling:</span>
                            <strong className="text-foreground">₹ {Number(evaluation.comfort_limit).toLocaleString('en-IN')}</strong>
                        </div>
                        <div className="flex justify-between">
                            <span>Your Stretch Ceiling:</span>
                            <strong className="text-foreground">₹ {Number(evaluation.stretch_limit).toLocaleString('en-IN')}</strong>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BuyAbilityBadge;
