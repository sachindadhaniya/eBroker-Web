'use client';

import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * RoomCategorizedPhotoGallery - AI Auto-Tagged Room Gallery with Virtual Staging
 * Categories: Living Room, Kitchen, Master Bedroom, Balcony, Floor Plan, Building Exterior.
 * Includes "✨ AI Furnish This Room" staging toggle and 1-Click Turnkey Interior Quote lead modal.
 */
const RoomCategorizedPhotoGallery = ({ propertyId = 1, initialPhotos = [] }) => {
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [photos, setPhotos] = useState(initialPhotos);
    const [loading, setLoading] = useState(false);
    const [stagedState, setStagedState] = useState({}); // tagId -> staged URL
    const [interiorModalPhoto, setInteriorModalPhoto] = useState(null);
    const [leadName, setLeadName] = useState('');
    const [leadPhone, setLeadPhone] = useState('');
    const [budgetRange, setBudgetRange] = useState('₹5 Lakhs - ₹10 Lakhs');
    const [leadSubmitted, setLeadSubmitted] = useState(false);

    useEffect(() => {
        if (!propertyId) return;

        const loadGallery = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${getApiBaseUrl()}/v1/staging/properties/${propertyId}/gallery`);
                const data = await res.json();
                if (!data.error && data.data?.gallery) {
                    const allList = [];
                    Object.values(data.data.gallery).forEach(group => {
                        allList.push(...group);
                    });
                    if (allList.length > 0) {
                        setPhotos(allList);
                    }
                }
            } catch (err) {
                console.error('Failed to load categorized photos:', err);
            } finally {
                setLoading(false);
            }
        };

        loadGallery();
    }, [propertyId]);

    const categories = [
        { key: 'ALL', label: 'All Photos' },
        { key: 'LIVING_ROOM', label: 'Living Room' },
        { key: 'KITCHEN', label: 'Kitchen' },
        { key: 'MASTER_BEDROOM', label: 'Master Bedroom' },
        { key: 'BALCONY', label: 'Balcony' },
        { key: 'FLOOR_PLAN', label: 'Floor Plan' },
        { key: 'BUILDING_EXTERIOR', label: 'Exterior' },
    ];

    const filteredPhotos = selectedCategory === 'ALL'
        ? photos
        : photos.filter(p => p.room_category === selectedCategory);

    const handleVirtualStage = async (photoTag) => {
        try {
            const res = await fetch(`${getApiBaseUrl()}/v1/staging/${photoTag.id}/furnish`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ style: 'MODERN_INDIAN' })
            });
            const data = await res.json();
            if (!data.error && data.photo_tag?.ai_staged_image_url) {
                setStagedState(prev => ({
                    ...prev,
                    [photoTag.id]: data.photo_tag.ai_staged_image_url
                }));
            }
        } catch (e) {
            console.error('Failed to stage room:', e);
        }
    };

    const handleInteriorQuoteSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${getApiBaseUrl()}/v1/staging/interior-quote`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    property_id: propertyId,
                    customer_name: leadName,
                    customer_phone: leadPhone,
                    budget_range: budgetRange,
                    room_type: interiorModalPhoto?.room_category || 'LIVING_ROOM',
                    staging_image_ref: interiorModalPhoto?.image_url,
                })
            });
            const data = await res.json();
            if (!data.error) {
                setLeadSubmitted(true);
            }
        } catch (err) {
            alert('Failed to submit quote: ' + err.message);
        }
    };

    return (
        <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 my-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
                <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                        AI-Tagged Photo Intelligence
                    </span>
                    <h3 className="text-xl font-bold text-gray-900 mt-1">
                        Explore Rooms & Detected Architectural Features
                    </h3>
                </div>

                {/* Category Tabs */}
                <div className="flex flex-wrap gap-1.5 bg-gray-50 p-1.5 rounded-2xl border border-gray-200">
                    {categories.map(cat => (
                        <button
                            key={cat.key}
                            type="button"
                            onClick={() => setSelectedCategory(cat.key)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                                selectedCategory === cat.key
                                    ? 'bg-indigo-600 text-white shadow'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Photo Grid */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPhotos.map((photo, idx) => {
                    const isStaged = !!stagedState[photo.id];
                    const currentImg = isStaged ? stagedState[photo.id] : photo.image_url;

                    return (
                        <div key={idx} className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition">
                            <div className="relative aspect-video bg-slate-900">
                                <img
                                    src={currentImg}
                                    alt={photo.room_category}
                                    className="w-full h-full object-cover"
                                />

                                {/* Category Tag */}
                                <span className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                                    {photo.room_category?.replace('_', ' ')}
                                </span>

                                {/* Staging State Badge */}
                                {isStaged && (
                                    <span className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-md shadow">
                                        ✨ Modern Indian Staged
                                    </span>
                                )}
                            </div>

                            {/* Amenities & AI Staging Controls */}
                            <div className="p-4 space-y-3">
                                {/* Detected Amenities Chips */}
                                {photo.detected_amenities && photo.detected_amenities.length > 0 && (
                                    <div>
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                                            Detected Amenities
                                        </span>
                                        <div className="flex flex-wrap gap-1">
                                            {photo.detected_amenities.slice(0, 3).map((amenity, i) => (
                                                <span key={i} className="text-[10px] bg-white text-gray-700 font-medium px-2 py-0.5 rounded-md border border-gray-200">
                                                    ✓ {amenity}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* AI Virtual Staging Action */}
                                {photo.is_empty_room && (
                                    <div className="pt-2 border-t border-gray-200 flex gap-2">
                                        {!isStaged ? (
                                            <button
                                                type="button"
                                                onClick={() => handleVirtualStage(photo)}
                                                className="flex-1 py-1.5 px-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow transition flex items-center justify-center gap-1.5"
                                            >
                                                <span>✨</span> AI Furnish This Room
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setInteriorModalPhoto(photo)}
                                                className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow transition"
                                            >
                                                📐 Get Turnkey Interior Quote
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Turnkey Interior Lead Modal */}
            {interiorModalPhoto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-gray-100">
                        <div className="flex justify-between items-center border-b pb-3">
                            <h4 className="font-bold text-base text-gray-900">
                                📐 Get Turnkey Interior Execution Quote
                            </h4>
                            <button
                                type="button"
                                onClick={() => { setInteriorModalPhoto(null); setLeadSubmitted(false); }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                ✕
                            </button>
                        </div>

                        {leadSubmitted ? (
                            <div className="py-8 text-center space-y-3">
                                <span className="text-4xl">🎉</span>
                                <h5 className="font-bold text-lg text-emerald-800">Interior Request Received!</h5>
                                <p className="text-xs text-gray-600">
                                    Our turnkey interior design partners will contact you within 24 hours with a 3D moodboard and itemized cost estimate.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => { setInteriorModalPhoto(null); setLeadSubmitted(false); }}
                                    className="mt-4 px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl"
                                >
                                    Done
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleInteriorQuoteSubmit} className="space-y-4 mt-4">
                                <p className="text-xs text-gray-600">
                                    Love the AI-staged Modern Indian look? Get verified local turnkey interior designers to execute this exact aesthetic within your budget.
                                </p>

                                <div>
                                    <label className="text-xs font-bold text-gray-700">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
                                        placeholder="Karan Verma"
                                        value={leadName}
                                        onChange={(e) => setLeadName(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-gray-700">Mobile Number</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
                                        placeholder="+91 98250 12345"
                                        value={leadPhone}
                                        onChange={(e) => setLeadPhone(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-gray-700">Estimated Budget Range</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 border rounded-xl text-sm font-semibold"
                                        value={budgetRange}
                                        onChange={(e) => setBudgetRange(e.target.value)}
                                    >
                                        <option value="₹3 Lakhs - ₹5 Lakhs">₹3 Lakhs - ₹5 Lakhs (Essential / Modular)</option>
                                        <option value="₹5 Lakhs - ₹10 Lakhs">₹5 Lakhs - ₹10 Lakhs (Premium / Modern Indian)</option>
                                        <option value="₹10 Lakhs - ₹20 Lakhs">₹10 Lakhs - ₹20 Lakhs (Luxury Turnkey)</option>
                                        <option value="₹20 Lakhs+">₹20 Lakhs+ (Ultra Luxury Designer Finish)</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg transition"
                                >
                                    Submit Interior Quote Request
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoomCategorizedPhotoGallery;
