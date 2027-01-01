'use client';

import React, { useState, useEffect } from 'react';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

/**
 * FamilyCoShoppingRoomModal - Family Co-Shopping Shared Workspace
 * Synchronize shortlisted properties, family votes (LOVE / MAYBE / PASS),
 * and pros/cons notes across spouses, parents, and co-buyers.
 */
const FamilyCoShoppingRoomModal = ({ isOpen, onClose, roomId = 1 }) => {
    const dialogRef = useAccessibleDialog(isOpen, onClose);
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
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose?.();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="family-coshopping-modal-title"
                className="bg-card text-card-foreground rounded-2xl shadow-card max-w-3xl w-full overflow-hidden border border-border my-8"
            >
                {/* Header */}
                <div className="bg-primary text-primary-foreground p-6 flex flex-wrap justify-between items-center gap-4 border-b border-border">
                    <div className="text-start">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary-foreground bg-primary-foreground/15 px-2.5 py-0.5 rounded-full border border-primary-foreground/25">
                            Family Co-Shopping Workspace
                        </span>
                        <h2 id="family-coshopping-modal-title" className="text-xl font-bold mt-1.5">
                            {roomData?.room?.room_name || 'Family Home Hunt Room'}
                        </h2>
                        <p className="text-xs text-primary-foreground/80 mt-0.5">
                            Collaborative shortlist with live voting, pros/cons, and unanimous decision matching.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleCopyInvite}
                        className="px-3.5 py-2 bg-primary-foreground/15 hover:bg-primary-foreground/25 border border-primary-foreground/25 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-soft-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <span>🔗</span> {copied ? 'Copied Invite!' : 'Invite Family'}
                    </button>
                </div>

                {/* Members Strip */}
                <div className="bg-muted/60 px-6 py-3 border-b border-border flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-foreground">Room Members:</span>
                        <div className="flex flex-wrap gap-1.5">
                            {roomData?.members?.map((m, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setCurrentMemberId(m.id)}
                                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                        currentMemberId === m.id
                                            ? 'bg-primary text-primary-foreground border-primary shadow-soft-xs'
                                            : 'bg-background text-foreground border-border hover:bg-muted'
                                    }`}
                                >
                                    {m.member_name} ({m.relationship})
                                </button>
                            ))}
                        </div>
                    </div>

                    <span className="text-[11px] text-muted-foreground font-medium">
                        Voting as: <strong className="text-foreground">{roomData?.members?.find(m => m.id === currentMemberId)?.member_name || 'You'}</strong>
                    </span>
                </div>

                {/* Shortlisted Properties & Voting List */}
                <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
                    {loading ? (
                        <div className="text-center py-12 text-muted-foreground text-xs">Loading family shortlist...</div>
                    ) : roomData?.items?.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground text-sm">
                            No properties shortlisted in this room yet. Add properties to start voting!
                        </div>
                    ) : (
                        roomData?.items?.map((item, idx) => (
                            <div key={idx} className="bg-muted/40 rounded-2xl p-4 border border-border shadow-soft-xs space-y-3">
                                <div className="flex flex-wrap justify-between items-start gap-2">
                                    <div className="text-start">
                                        <h4 className="font-bold text-sm text-foreground">
                                            {item.property?.title || item.project?.title || 'Shortlisted Luxury Flat'}
                                        </h4>
                                        <p className="text-xs text-muted-foreground">
                                            📍 {[item.property?.locality, item.property?.city].filter(Boolean).join(', ') || 'Location unavailable'}{item.property?.price ? ` • ₹ ${Number(item.property.price).toLocaleString('en-IN')}` : ''}
                                        </p>
                                    </div>

                                    {/* Vote Tallies */}
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs px-2 py-1 bg-danger-soft text-destructive font-bold rounded-xl flex items-center gap-1 border border-destructive/20">
                                            ❤️ {item.tallies.love}
                                        </span>
                                        <span className="text-xs px-2 py-1 bg-warning-soft text-warning font-bold rounded-xl flex items-center gap-1 border border-warning/20">
                                            🤔 {item.tallies.maybe}
                                        </span>
                                        <span className="text-xs px-2 py-1 bg-muted text-muted-foreground font-bold rounded-xl flex items-center gap-1 border border-border">
                                            ✕ {item.tallies.pass}
                                        </span>
                                    </div>
                                </div>

                                {/* Pros & Cons Notes */}
                                {(item.notes_pros || item.notes_cons) && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                        {item.notes_pros && (
                                            <div className="p-2.5 bg-success-soft rounded-xl border border-success/20 text-success text-start">
                                                <strong>Pros:</strong> {item.notes_pros}
                                            </div>
                                        )}
                                        {item.notes_cons && (
                                            <div className="p-2.5 bg-danger-soft rounded-xl border border-destructive/20 text-destructive text-start">
                                                <strong>Cons:</strong> {item.notes_cons}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Voting Buttons for Current Member */}
                                <div className="pt-2.5 border-t border-border flex flex-wrap justify-between items-center gap-2">
                                    <span className="text-xs font-semibold text-muted-foreground">Your Family Vote:</span>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleVote(item.item_id, 'LOVE')}
                                            className="px-3 py-1.5 bg-background hover:bg-danger-soft text-destructive border border-destructive/30 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            ❤️ Love It
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVote(item.item_id, 'MAYBE')}
                                            className="px-3 py-1.5 bg-background hover:bg-warning-soft text-warning border border-warning/30 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            🤔 Maybe
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleVote(item.item_id, 'PASS')}
                                            className="px-3 py-1.5 bg-background hover:bg-muted text-muted-foreground border border-border rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                <div className="bg-muted/50 px-6 py-4 border-t border-border flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-bold hover:bg-primary/90 transition shadow-soft-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FamilyCoShoppingRoomModal;
