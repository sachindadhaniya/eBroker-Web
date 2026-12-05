'use client';

import React, { useState, useEffect } from 'react';

/**
 * BankAuctionsHubCard - SARFAESI Act Bank Auction Hub Card
 * Displays Reserve Price vs Market Value, EMD Amount, EMD Submission Countdown Timer,
 * Possession Type (Physical/Symbolic), and Notice PDF download.
 */
const BankAuctionsHubCard = ({ auction }) => {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: false });

    useEffect(() => {
        if (!auction?.emd_submission_deadline) return;

        const target = new Date(auction.emd_submission_deadline).getTime();

        const calculate = () => {
            const now = new Date().getTime();
            const diff = target - now;

            if (diff <= 0) {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true });
            } else {
                setTimeLeft({
                    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((diff / 1000 / 60) % 60),
                    seconds: Math.floor((diff / 1000) % 60),
                    isPassed: false
                });
            }
        };

        calculate();
        const timer = setInterval(calculate, 1000);
        return () => clearInterval(timer);
    }, [auction?.emd_submission_deadline]);

    if (!auction) return null;

    const discount = auction.discount_pct_vs_market || 
        (auction.estimated_market_value > auction.reserve_price 
            ? Math.round(((auction.estimated_market_value - auction.reserve_price) / auction.estimated_market_value) * 100) 
            : 0);

    return (
        <div className="bg-card text-card-foreground rounded-2xl shadow-card border border-border overflow-hidden hover:shadow-lg transition-all duration-300">
            {/* Header / Bank Tag */}
            <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 px-5 py-4 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-black text-amber-400 border border-white/20 text-sm">
                        {auction.bank_name?.substring(0, 3)?.toUpperCase() || 'BNK'}
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-white tracking-wide">{auction.bank_name}</h4>
                        <p className="text-[11px] text-blue-200">
                            {auction.branch_name || 'Asset Recovery Management Branch'}
                        </p>
                    </div>
                </div>

                <div className="text-end">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                        {auction.possession_type || 'PHYSICAL'} POSSESSION
                    </span>
                </div>
            </div>

            {/* Property Title & Location */}
            <div className="p-5">
                <div className="flex justify-between items-start gap-2">
                    <div>
                        <h3 className="font-bold text-foreground text-base line-clamp-1">
                            {auction.property_title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <span>📍</span> {auction.locality}, {auction.city}
                        </p>
                    </div>

                    {discount > 0 && (
                        <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs whitespace-nowrap">
                            {discount}% BELOW MARKET
                        </span>
                    )}
                </div>

                {/* Price Grid */}
                <div className="mt-4 grid grid-cols-2 gap-3 p-3 bg-muted/50 rounded-xl border border-border">
                    <div>
                        <span className="text-[11px] text-muted-foreground uppercase tracking-wide">Reserve Price</span>
                        <p className="text-lg font-black text-primary">
                            ₹ {Number(auction.reserve_price).toLocaleString('en-IN')}
                        </p>
                    </div>
                    <div>
                        <span className="text-[11px] text-muted-foreground uppercase tracking-wide">Est. Market Value</span>
                        <p className="text-sm font-semibold text-muted-foreground line-through">
                            ₹ {Number(auction.estimated_market_value).toLocaleString('en-IN')}
                        </p>
                    </div>
                </div>

                {/* EMD & Auction Countdown */}
                <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                    <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-amber-800 dark:text-amber-300">EMD Amount (10%):</span>
                        <span className="font-bold text-amber-900 dark:text-amber-200">₹ {Number(auction.emd_amount).toLocaleString('en-IN')}</span>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-amber-500/30 flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">EMD Deadline Closes In:</span>
                        {timeLeft.isPassed ? (
                            <span className="text-xs font-bold text-destructive bg-destructive/15 px-2 py-0.5 rounded-lg">
                                Bidding Closed
                            </span>
                        ) : (
                            <div className="flex gap-1 text-center font-mono font-bold text-xs text-foreground">
                                <span className="bg-card border border-border px-1.5 py-0.5 rounded-lg shadow-sm">{timeLeft.days}d</span>:
                                <span className="bg-card border border-border px-1.5 py-0.5 rounded-lg shadow-sm">{timeLeft.hours}h</span>:
                                <span className="bg-card border border-border px-1.5 py-0.5 rounded-lg shadow-sm">{timeLeft.minutes}m</span>:
                                <span className="bg-card border border-border px-1.5 py-0.5 rounded-lg shadow-sm">{timeLeft.seconds}s</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-4 pt-4 border-t border-border flex gap-2">
                    {auction.auction_notice_pdf_url && (
                        <a
                            href={auction.auction_notice_pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2 px-3 text-center rounded-xl border border-border text-foreground text-xs font-bold hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            📄 SARFAESI Notice
                        </a>
                    )}
                    <button
                        type="button"
                        onClick={() => alert(`Contact Nodal Officer: ${auction.authorized_officer_name || 'Chief Manager'} at ${auction.authorized_officer_phone || '+91 1800 22 2244'}`)}
                        className="flex-1 py-2 px-3 bg-primary text-primary-foreground rounded-xl text-xs font-bold hover:bg-primary/90 transition shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        📞 Contact Officer
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BankAuctionsHubCard;
