'use client';

import React, { useState, useEffect } from 'react';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

/**
 * VerticalReelsFeedModal - 9:16 Vertical Video Discovery Feed ("Property Shorts")
 * Overlays interactive pills: Price, BHK, Locality, RERA badge, and 1-Tap WhatsApp inquiry.
 */
const VerticalReelsFeedModal = ({ isOpen, onClose, city = '' }) => {
    const dialogRef = useAccessibleDialog(isOpen, onClose);
    const [reels, setReels] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [likedReels, setLikedReels] = useState({});

    useEffect(() => {
        if (!isOpen) return;

        const fetchReels = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/v1/reels/feed?city=${encodeURIComponent(city)}`);
                const data = await res.json();
                if (!data.error && data.reels?.data) {
                    setReels(data.reels.data);
                }
            } catch (err) {
                console.error('Failed to load property reels:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchReels();
    }, [isOpen, city]);

    if (!isOpen) return null;

    const currentReel = reels[currentIndex];

    const handleNext = () => {
        if (currentIndex < reels.length - 1) {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    const handleLike = async (reelId) => {
        setLikedReels(prev => ({ ...prev, [reelId]: !prev[reelId] }));
        try {
            await fetch(`/api/v1/reels/${reelId}/like`, { method: 'POST' });
        } catch (e) {}
    };

    const handleWhatsAppInquiry = async (reelId) => {
        try {
            const res = await fetch(`/api/v1/reels/${reelId}/inquiry`, { method: 'POST' });
            const data = await res.json();
            if (!data.error && data.data?.whatsapp_deeplink) {
                window.open(data.data.whatsapp_deeplink, '_blank');
            }
        } catch (e) {}
    };

    return (
        <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Property Shorts Feed"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose?.();
            }}
        >
            {/* Close Button */}
            <button
                type="button"
                onClick={onClose}
                aria-label="Close reels"
                className="absolute top-5 end-5 z-50 text-white text-2xl w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                ✕
            </button>

            {loading ? (
                <div className="text-white text-center">
                    <div className="w-12 h-12 border-4 border-warning border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-xs uppercase tracking-widest text-white/75">Loading Property Shorts...</p>
                </div>
            ) : reels.length === 0 ? (
                <div className="text-white text-center p-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-card max-w-sm">
                    <p className="text-base font-bold">No Property Shorts available yet in this city.</p>
                    <button
                        type="button"
                        onClick={onClose}
                        className="mt-4 px-4 py-2 bg-warning text-warning-foreground font-bold text-xs rounded-xl transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        Close
                    </button>
                </div>
            ) : (
                <div className="relative w-full max-w-sm h-[88vh] bg-black rounded-2xl overflow-hidden shadow-card border border-white/20 flex flex-col justify-between">
                    {/* Video Simulation / Backdrop */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/60 z-10 pointer-events-none"></div>
                    <video
                        key={currentReel?.id}
                        src={currentReel?.video_url}
                        poster={currentReel?.thumbnail_url}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                    />

                    {/* Top Header Overlay */}
                    <div className="relative z-20 p-5 flex justify-between items-center text-white">
                        <span className="text-xs font-black uppercase tracking-wider bg-destructive/90 text-destructive-foreground px-2.5 py-1 rounded-xl shadow-soft-sm">
                            ⚡ LIVE SHORTS
                        </span>
                        <div className="text-xs text-white/80 font-mono">
                            {currentIndex + 1} / {reels.length}
                        </div>
                    </div>

                    {/* Right-Side Action Controls */}
                    <div className="absolute end-4 bottom-28 z-30 flex flex-col items-center gap-4 text-white">
                        {/* Like Button */}
                        <button
                            type="button"
                            onClick={() => handleLike(currentReel.id)}
                            className="flex flex-col items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl transition ${
                                likedReels[currentReel.id] ? 'bg-destructive text-destructive-foreground' : 'bg-black/50 text-white hover:bg-black/70'
                            }`}>
                                ♥
                            </div>
                            <span className="text-[11px] font-bold mt-1">
                                {(currentReel.likes_count || 0) + (likedReels[currentReel.id] ? 1 : 0)}
                            </span>
                        </button>

                        {/* WhatsApp CTA */}
                        <button
                            type="button"
                            onClick={() => handleWhatsAppInquiry(currentReel.id)}
                            className="flex flex-col items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <div className="w-11 h-11 rounded-xl bg-success hover:bg-success/90 text-success-foreground flex items-center justify-center text-xl shadow-soft-md transition">
                                💬
                            </div>
                            <span className="text-[11px] font-bold mt-1 text-success">Enquire</span>
                        </button>
                    </div>

                    {/* Bottom Metadata & Interactive Pills */}
                    <div className="relative z-20 p-5 text-white space-y-2.5">
                        <div className="flex flex-wrap gap-1.5 items-center">
                            <span className="text-xs font-black bg-warning text-warning-foreground px-2.5 py-0.5 rounded-xl shadow-soft-sm">
                                ₹ {Number(currentReel.price).toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs font-bold bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-xl">
                                {currentReel.bhk}
                            </span>
                            {currentReel.rera_number && (
                                <span className="text-[10px] font-semibold bg-success/85 text-success-foreground px-2 py-0.5 rounded-xl">
                                    ✓ RERA Verified
                                </span>
                            )}
                        </div>

                        <div>
                            <h3 className="text-base font-bold line-clamp-1 drop-shadow-md">
                                {currentReel.title}
                            </h3>
                            <p className="text-xs text-white/80 flex items-center gap-1 drop-shadow">
                                <span>📍</span> {currentReel.locality}, {currentReel.city}
                            </p>
                        </div>

                        {/* 1-Tap WhatsApp CTA Bar */}
                        <button
                            type="button"
                            onClick={() => handleWhatsAppInquiry(currentReel.id)}
                            className="w-full py-2.5 bg-success hover:bg-success/90 text-success-foreground text-xs font-black rounded-xl shadow-soft-md flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <span>💬</span> 1-Tap WhatsApp Tour Booking
                        </button>
                    </div>

                    {/* Vertical Navigation Arrows */}
                    <div className="absolute inset-y-0 inset-x-0 flex justify-between items-center pointer-events-none px-2 z-20">
                        <button
                            type="button"
                            disabled={currentIndex === 0}
                            onClick={handlePrev}
                            aria-label="Previous reel"
                            className="pointer-events-auto w-8 h-8 rounded-xl bg-white/20 hover:bg-white/40 text-white flex items-center justify-center text-xs disabled:opacity-0 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            ▲
                        </button>
                        <button
                            type="button"
                            disabled={currentIndex === reels.length - 1}
                            onClick={handleNext}
                            aria-label="Next reel"
                            className="pointer-events-auto w-8 h-8 rounded-xl bg-white/20 hover:bg-white/40 text-white flex items-center justify-center text-xs disabled:opacity-0 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            ▼
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VerticalReelsFeedModal;
