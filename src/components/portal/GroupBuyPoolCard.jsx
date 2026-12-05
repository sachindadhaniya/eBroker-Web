import React, { useState } from 'react';

export default function GroupBuyPoolCard({
    pool = {
        id: 1,
        pool_code: 'GRP-2026-X7712',
        title: 'Pre-Launch 10-Buyer Syndicate — Tower C 3BHKs',
        description: 'Join 10 verified buyers to unlock ₹250/sq.ft builder discount + 1 year free clubhouse maintenance.',
        target_members_count: 10,
        current_members_count: 7,
        discount_per_sqft: 250,
        token_amount_per_member: 25000,
        status: 'OPEN',
        expires_at: '2026-11-05'
    },
    onJoin = () => {}
}) {
    const [joining, setJoining] = useState(false);
    const [joined, setJoined] = useState(false);

    const progressPct = Math.min(100, Math.round((pool.current_members_count / pool.target_members_count) * 100));
    const spotsLeft = Math.max(0, pool.target_members_count - pool.current_members_count);

    const handleJoin = async () => {
        setJoining(true);
        try {
            await onJoin(pool.id);
            setJoined(true);
        } finally {
            setJoining(false);
        }
    };

    return (
        <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 max-w-lg hover:border-primary/40 transition-all">
            <div className="flex justify-between items-center mb-3">
                <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {pool.status === 'UNLOCKED' ? '🎉 Syndicate Unlocked' : '⚡ 10-Buyer Syndicate Pool'}
                </span>
                <span className="text-xs font-mono text-muted-foreground">{pool.pool_code}</span>
            </div>

            <h3 className="text-lg font-bold text-foreground mb-1">{pool.title}</h3>
            <p className="text-xs text-muted-foreground mb-4">{pool.description}</p>

            {/* Discount Highlight */}
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 flex justify-between items-center mb-4">
                <div>
                    <span className="text-xs text-emerald-700 dark:text-emerald-300 block font-medium">Syndicate Discount Benefit</span>
                    <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300">₹{pool.discount_per_sqft} / sq.ft OFF</span>
                </div>
                <div className="text-end">
                    <span className="text-xs text-muted-foreground block">Refundable Token</span>
                    <span className="text-sm font-bold text-foreground">₹{pool.token_amount_per_member.toLocaleString('en-IN')}</span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
                <div className="flex justify-between text-xs font-semibold text-foreground mb-1">
                    <span>Pool Filling: <strong>{pool.current_members_count} of {pool.target_members_count} Buyers</strong></span>
                    <span className="text-primary">{spotsLeft} Spots Remaining</span>
                </div>
                <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                    <div
                        className="bg-primary h-full rounded-full transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                    />
                </div>
            </div>

            {/* CTA */}
            {joined ? (
                <div className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-center font-bold text-xs py-2.5 rounded-xl border border-emerald-500/30">
                    ✓ You Have Joined This Syndicate Pool!
                </div>
            ) : (
                <button
                    onClick={handleJoin}
                    disabled={joining || pool.status !== 'OPEN'}
                    className="w-full bg-primary hover:opacity-90 text-primary-foreground font-bold text-sm py-2.5 rounded-xl shadow-sm transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {joining ? 'Joining Pool...' : `Join 10-Buyer Syndicate (Deposit ₹${(pool.token_amount_per_member / 1000).toFixed(0)}k)`}
                </button>
            )}
        </div>
    );
}
