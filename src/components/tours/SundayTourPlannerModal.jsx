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
        if (!selectedProperties || selectedProperties.length < 2) {
            alert('Please select at least 2 properties to plan an itinerary.');
            return;
        }

        setLoading(true);
        try {
            const propsToPlan = selectedProperties;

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
            <div className="bg-card text-card-foreground rounded-2xl shadow-card max-w-2xl w-full overflow-hidden border border-border my-8">
                {/* Header */}
                <div className="bg-primary text-primary-foreground p-6 flex justify-between items-center">
                    <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-warning bg-warning/20 px-2.5 py-0.5 rounded-full border border-warning/30">
                            Smart Route Optimizer
                        </span>
                        <h2 className="text-xl font-bold mt-1">
                            Sunday Multi-Property Site-Visit Tour Planner
                        </h2>
                        <p className="text-xs text-primary-foreground/80 mt-0.5">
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
                            <p className="text-xs text-muted-foreground">
                                Select your preferred Sunday and starting time. Our route optimization engine will sequence your shortlisted visits to minimize drive time and traffic delays.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-foreground">Tour Date (Sunday Recommended)</label>
                                    <input
                                        type="date"
                                        className="w-full mt-1 px-3 py-2 bg-background border border-input text-foreground rounded-xl text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={tourDate}
                                        onChange={(e) => setTourDate(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-foreground">Tour Departure Time</label>
                                    <select
                                        className="w-full mt-1 px-3 py-2 bg-background border border-input text-foreground rounded-xl text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                                className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold shadow-soft-md transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {loading ? 'Optimizing Driving Route...' : '🚀 Generate Optimized Sunday Tour Itinerary'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Summary Metrics */}
                            <div className="grid grid-cols-3 gap-3 p-4 bg-info-soft rounded-2xl border border-info/20 text-center">
                                <div>
                                    <span className="text-[10px] text-info uppercase font-bold">Total Stops</span>
                                    <p className="text-lg font-black text-foreground">{itinerary.total_properties_count} Properties</p>
                                </div>
                                <div>
                                    <span className="text-[10px] text-info uppercase font-bold">Driving Distance</span>
                                    <p className="text-lg font-black text-foreground">{itinerary.total_estimated_distance_km} KM</p>
                                </div>
                                <div>
                                    <span className="text-[10px] text-info uppercase font-bold">Tour Duration</span>
                                    <p className="text-lg font-black text-foreground">{itinerary.total_duration_hours} Hours</p>
                                </div>
                            </div>

                            {/* Sequential Stops Timeline */}
                            <div className="space-y-3">
                                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                    Optimized Stop Schedule
                                </h4>
                                {itinerary.stops?.map((stop, i) => (
                                    <div key={i} className="flex items-start gap-3 p-3 bg-muted/40 rounded-xl border border-border">
                                        <div className="w-7 h-7 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                                            {stop.stop_sequence}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center">
                                                <h5 className="font-bold text-xs text-foreground">
                                                    {stop.property?.title || `Property Stop #${stop.stop_sequence}`}
                                                </h5>
                                                <span className="text-[11px] font-mono font-bold text-primary bg-card px-2 py-0.5 rounded-lg border border-border">
                                                    {stop.scheduled_arrival_time?.substring(0, 5)} - {stop.scheduled_departure_time?.substring(0, 5)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center text-[11px] text-muted-foreground mt-1">
                                                <span>Transit: {stop.distance_from_prev_km > 0 ? `${stop.distance_from_prev_km} km from previous` : 'Starting Point'}</span>
                                                <span className="text-success font-semibold font-mono">Gate Pass: {stop.gate_pass_code}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Master QR Pass Card */}
                            <div className="p-4 bg-success-soft border border-success/30 rounded-2xl flex items-center justify-between">
                                <div>
                                    <span className="text-[10px] font-extrabold uppercase text-success bg-success/15 px-2 py-0.5 rounded-lg">
                                        Single Master QR Tour Pass
                                    </span>
                                    <p className="text-xs font-bold text-foreground mt-1">
                                        Pass ID: {itinerary.itinerary_code}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Show this single QR code at all society gates for instant contactless entry.
                                    </p>
                                </div>
                                <div className="w-14 h-14 bg-white p-1 rounded-xl border border-success/30 flex items-center justify-center font-black text-xs text-slate-900 shadow-soft-xs">
                                    [QR CODE]
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="bg-muted/30 px-6 py-4 border-t border-border flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-bold hover:bg-primary/90 transition shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {itinerary ? 'Save to My Calendar' : 'Cancel'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SundayTourPlannerModal;
