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
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 max-w-lg hover:border-indigo-300 transition-all">
            <div className="flex justify-between items-center mb-3">
                <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {pool.status === 'UNLOCKED' ? '🎉 Syndicate Unlocked' : '⚡ 10-Buyer Syndicate Pool'}
                </span>
                <span className="text-xs font-mono text-slate-400">{pool.pool_code}</span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-1">{pool.title}</h3>
            <p className="text-xs text-slate-600 mb-4">{pool.description}</p>

            {/* Discount Highlight */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex justify-between items-center mb-4">
                <div>
                    <span className="text-xs text-emerald-800 block font-medium">Syndicate Discount Benefit</span>
                    <span className="text-lg font-extrabold text-emerald-700">₹{pool.discount_per_sqft} / sq.ft OFF</span>
                </div>
                <div className="text-right">
                    <span className="text-xs text-slate-500 block">Refundable Token</span>
                    <span className="text-sm font-bold text-slate-800">₹{pool.token_amount_per_member.toLocaleString('en-IN')}</span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Pool Filling: <strong>{pool.current_members_count} of {pool.target_members_count} Buyers</strong></span>
                    <span className="text-indigo-600">{spotsLeft} Spots Remaining</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                        className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                    />
                </div>
            </div>

            {/* CTA */}
            {joined ? (
                <div className="bg-emerald-50 text-emerald-700 text-center font-bold text-xs py-2.5 rounded-xl border border-emerald-200">
                    ✓ You Have Joined This Syndicate Pool!
                </div>
            ) : (
                <button
                    onClick={handleJoin}
                    disabled={joining || pool.status !== 'OPEN'}
                    className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold text-sm py-2.5 rounded-xl shadow-md transition-all disabled:opacity-50"
                >
                    {joining ? 'Joining Pool...' : `Join 10-Buyer Syndicate (Deposit ₹${(pool.token_amount_per_member / 1000).toFixed(0)}k)`}
                </button>
            )}
        </div>
    );
}
