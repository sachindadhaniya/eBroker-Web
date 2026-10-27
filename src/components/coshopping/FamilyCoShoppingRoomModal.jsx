'use client';

import React, { useState, useEffect } from 'react';

/**
 * FamilyCoShoppingRoomModal - Family Co-Shopping Shared Workspace
 * Synchronize shortlisted properties, family votes (LOVE / MAYBE / PASS),
 * and pros/cons notes across spouses, parents, and co-buyers.
 */
const FamilyCoShoppingRoomModal = ({ isOpen, onClose, roomId = 1 }) => {
    const [roomData, setRoomData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentMemberId, setCurrentMemberId] = useState(1);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        const fetchRoom = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/v1/coshopping/rooms/${roomId}`);
                const data = await res.json();
                if (!data.error && data.data) {
                    setRoomData(data.data);
                }
            } catch (err) {
                console.error('Failed to load co-shopping room:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchRoom();
    }, [isOpen, roomId]);

    if (!isOpen) return null;

    const handleVote = async (itemId, voteType) => {
        try {
            const res = await fetch(`/api/v1/coshopping/items/${itemId}/vote`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    member_id: currentMemberId,
                    vote: voteType,
                })
            });
            const data = await res.json();
            if (!data.error) {
                // Refresh room state
                const refreshRes = await fetch(`/api/v1/coshopping/rooms/${roomId}`);
                const refreshData = await refreshRes.json();
                if (!refreshData.error) setRoomData(refreshData.data);
            }
        } catch (e) {
            console.error('Failed to vote:', e);
        }
    };

    const handleCopyInvite = () => {
        if (roomData?.room?.invite_token) {
            const url = `${window.location.origin}/join-room?token=${roomData.room.invite_token}`;
            navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border border-gray-100 my-8">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-sky-950 text-white p-6 flex justify-between items-center">
                    <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2.5 py-0.5 rounded-full border border-amber-400/30">
                            Family Co-Shopping Workspace
                        </span>
                        <h2 className="text-xl font-bold mt-1">
                            {roomData?.room?.room_name || 'Family Home Hunt Room'}
                        </h2>
                        <p className="text-xs text-purple-200 mt-0.5">
                            Collaborative shortlist with live voting, pros/cons, and unanimous decision matching.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleCopyInvite}
                        className="px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow"
                    >
                        <span>🔗</span> {copied ? 'Copied Invite!' : 'Invite Family'}
                    </button>
                </div>

                {/* Members Strip */}
                <div className="bg-purple-50 px-6 py-3 border-b border-purple-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-purple-900">Room Members:</span>
                        <div className="flex gap-1.5">
                            {roomData?.members?.map((m, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setCurrentMemberId(m.id)}
                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                                        currentMemberId === m.id
                                            ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                                            : 'bg-white text-gray-700 border-gray-200'
                                    }`}
                                >
                                    {m.member_name} ({m.relationship})
                                </button>
                            ))}
                        </div>
                    </div>

                    <span className="text-[11px] text-purple-700 font-medium">
                        Voting as: <strong>{roomData?.members?.find(m => m.id === currentMemberId)?.member_name || 'You'}</strong>
                    </span>
                </div>

                {/* Shortlisted Properties & Voting List */}
                <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
                    {loading ? (
                        <div className="text-center py-12 text-gray-400 text-xs">Loading family shortlist...</div>
                    ) : roomData?.items?.length === 0 ? (
                        <div className="text-center py-12 text-gray-400 text-sm">
                            No properties shortlisted in this room yet. Add properties to start voting!
                        </div>
                    ) : (
                        roomData?.items?.map((item, idx) => (
                            <div key={idx} className="bg-gray-50 rounded-2xl p-4 border border-gray-200 shadow-sm space-y-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-bold text-sm text-gray-900">
                                            {item.property?.title || item.project?.title || 'Shortlisted Luxury Flat'}
                                        </h4>
                                        <p className="text-xs text-gray-500">
                                            📍 {item.property?.locality || 'Satellite'}, {item.property?.city || 'Ahmedabad'} • ₹ {Number(item.property?.price || 8500000).toLocaleString('en-IN')}
                                        </p>
                                    </div>

                                    {/* Vote Tallies */}
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs px-2 py-1 bg-red-100 text-red-700 font-bold rounded-lg flex items-center gap-1">
                                            ❤️ {item.tallies.love}
                                        </span>
                                        <span className="text-xs px-2 py-1 bg-amber-100 text-amber-700 font-bold rounded-lg flex items-center gap-1">
                                            🤔 {item.tallies.maybe}
                                        </span>
                                        <span className="text-xs px-2 py-1 bg-gray-200 text-gray-700 font-bold rounded-lg flex items-center gap-1">
                                            ✕ {item.tallies.pass}
                                        </span>
                                    </div>
                                </div>

                                {/* Pros & Cons Notes */}
                                {(item.notes_pros || item.notes_cons) && (
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        {item.notes_pros && (
                                            <div className="p-2 bg-emerald-50 rounded-lg border border-emerald-100 text-emerald-800">
                                                <strong>Pros:</strong> {item.notes_pros}
                                            </div>
                                        )}
                                        {item.notes_cons && (
                                            <div className="p-2 bg-red-50 rounded-lg border border-red-100 text-red-800">
                                                <strong>Cons:</strong> {item.notes_cons}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Voting Buttons for Current Member */}
                                <div className="pt-2 border-t border-gray-200 flex justify-between items-center">
                                    <span className="text-xs font-semibold text-gray-600">Your Family Vote:</span>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleVote(item.item_id, 'LOVE')}
                                            className="px-3 py-1 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-bold transition"
                                        >
                                            ❤️ Love It
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVote(item.item_id, 'MAYBE')}
                                            className="px-3 py-1 bg-white hover:bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-bold transition"
                                        >
                                            🤔 Maybe
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVote(item.item_id, 'PASS')}
                                            className="px-3 py-1 bg-white hover:bg-gray-100 text-gray-600 border border-gray-200 rounded-lg text-xs font-bold transition"
                                        >
                                            ✕ Pass
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 border-t flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-black transition shadow"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FamilyCoShoppingRoomModal;
