'use client';

import React, { useState } from 'react';

/**
 * SundayTourPlannerModal - Multi-Property Sunday Site-Visit Route Planner
 * Sequences 2 to 6 properties by shortest driving route, schedules sequential slots,
 * and generates a Single Master QR Tour Pass.
 */
const SundayTourPlannerModal = ({ isOpen, onClose, selectedProperties = [] }) => {
    const [tourDate, setTourDate] = useState(
        // Default to upcoming Sunday
        (() => {
            const d = new Date();
            d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
            return d.toISOString().split('T')[0];
        })()
    );
    const [startTime, setStartTime] = useState('10:00');
    const [loading, setLoading] = useState(false);
    const [itinerary, setItinerary] = useState(null);

    if (!isOpen) return null;

    const handlePlanTour = async () => {
        setLoading(true);
        try {
            // Default demo properties if empty
            const propsToPlan = selectedProperties.length >= 2 ? selectedProperties : [
                { property_id: 1, title: 'Samarpan Towers (Satellite)', latitude: 23.0304, longitude: 72.5178 },
                { property_id: 2, title: 'Grand Imperial (Bodakdev)', latitude: 23.0412, longitude: 72.5085 },
                { property_id: 3, title: 'Venus Atlantis (Prahlad Nagar)', latitude: 23.0125, longitude: 72.5110 },
            ];

            const res = await fetch('/api/v1/tours/plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    properties: propsToPlan,
                    tour_date: tourDate,
                    start_time: startTime,
                })
            });
            const data = await res.json();
            if (!data.error && data.itinerary) {
                setItinerary(data.itinerary);
            } else {
                alert(data.message || 'Failed to plan tour.');
            }
        } catch (err) {
            alert('Failed to plan tour: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 my-8">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-900 via-sky-950 to-indigo-900 text-white p-6 flex justify-between items-center">
                    <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2.5 py-0.5 rounded-full border border-amber-400/30">
                            Smart Route Optimizer
                        </span>
                        <h2 className="text-xl font-bold mt-1">
                            Sunday Multi-Property Site-Visit Tour Planner
                        </h2>
                        <p className="text-xs text-blue-200 mt-0.5">
                            Automated shortest driving sequence, synchronized slots & single master gate QR pass.
                        </p>
                    </div>
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl border border-white/20">
                        🗺️
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto">
                    {!itinerary ? (
                        <div className="space-y-4">
                            <p className="text-xs text-gray-600">
                                Select your preferred Sunday and starting time. Our route optimization engine will sequence your shortlisted visits to minimize drive time and traffic delays.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Tour Date (Sunday Recommended)</label>
                                    <input
                                        type="date"
                                        className="w-full mt-1 px-3 py-2 border rounded-xl text-sm font-semibold"
                                        value={tourDate}
                                        onChange={(e) => setTourDate(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700">Tour Departure Time</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 border rounded-xl text-sm font-semibold"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                    >
                                        <option value="09:30">09:30 AM</option>
                                        <option value="10:00">10:00 AM (Recommended)</option>
                                        <option value="11:00">11:00 AM</option>
                                        <option value="02:00">02:00 PM</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={loading}
                                onClick={handlePlanTour}
                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg transition disabled:opacity-50"
                            >
                                {loading ? 'Optimizing Driving Route...' : '🚀 Generate Optimized Sunday Tour Itinerary'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Summary Metrics */}
                            <div className="grid grid-cols-3 gap-3 p-4 bg-sky-50/60 rounded-2xl border border-sky-100 text-center">
                                <div>
                                    <span className="text-[10px] text-sky-800 uppercase font-bold">Total Stops</span>
                                    <p className="text-lg font-black text-sky-950">{itinerary.total_properties_count} Properties</p>
                                </div>
                                <div>
                                    <span className="text-[10px] text-sky-800 uppercase font-bold">Driving Distance</span>
                                    <p className="text-lg font-black text-sky-950">{itinerary.total_estimated_distance_km} KM</p>
                                </div>
                                <div>
                                    <span className="text-[10px] text-sky-800 uppercase font-bold">Tour Duration</span>
                                    <p className="text-lg font-black text-sky-950">{itinerary.total_duration_hours} Hours</p>
                                </div>
                            </div>

                            {/* Sequential Stops Timeline */}
                            <div className="space-y-3">
                                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                                    Optimized Stop Schedule
                                </h4>
                                {itinerary.stops?.map((stop, i) => (
                                    <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
                                        <div className="w-7 h-7 rounded-full bg-blue-900 text-white font-bold flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                                            {stop.stop_sequence}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center">
                                                <h5 className="font-bold text-xs text-gray-900">
                                                    {stop.property?.title || `Property Stop #${stop.stop_sequence}`}
                                                </h5>
                                                <span className="text-[11px] font-mono font-bold text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-100">
                                                    {stop.scheduled_arrival_time?.substring(0, 5)} - {stop.scheduled_departure_time?.substring(0, 5)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center text-[11px] text-gray-500 mt-1">
                                                <span>Transit: {stop.distance_from_prev_km > 0 ? `${stop.distance_from_prev_km} km from previous` : 'Starting Point'}</span>
                                                <span className="text-emerald-700 font-semibold font-mono">Gate Pass: {stop.gate_pass_code}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Master QR Pass Card */}
                            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
                                <div>
                                    <span className="text-[10px] font-extrabold uppercase text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                                        Single Master QR Tour Pass
                                    </span>
                                    <p className="text-xs font-bold text-emerald-950 mt-1">
                                        Pass ID: {itinerary.itinerary_code}
                                    </p>
                                    <p className="text-[11px] text-emerald-800">
                                        Show this single QR code at all society gates for instant contactless entry.
                                    </p>
                                </div>
                                <div className="w-14 h-14 bg-white p-1 rounded-xl border border-emerald-300 flex items-center justify-center font-black text-xs text-gray-900 shadow">
                                    [QR CODE]
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 border-t flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-black transition shadow"
                    >
                        {itinerary ? 'Save to My Calendar' : 'Cancel'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SundayTourPlannerModal;
