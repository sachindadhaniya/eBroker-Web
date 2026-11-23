import React, { useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Download, Layers, Ruler, CheckCircle2 } from 'lucide-react';

export default function FloorPlanViewer({ plans = [], onInquire }) {
  const [selectedPlanIndex, setSelectedPlanIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [activeTab, setActiveTab] = useState('2d'); // '2d' or '3d'
  const [highlightedRoom, setHighlightedRoom] = useState(null);

  if (!plans || plans.length === 0) {
    return (
      <div className="p-12 text-center bg-gray-50 rounded-2xl border border-gray-200/60 space-y-3">
        <div className="p-3 bg-amber-50 text-amber-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
          <Layers className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-gray-900">No Floor Plans Uploaded Yet</h3>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          Upload 2BHK, 3BHK, or Penthouse unit floor plans with carpet area dimensions to display architectural blueprints to prospective buyers.
        </p>
      </div>
    );
  }

  const plan = plans[selectedPlanIndex] || plans[0];

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.25, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" /> RERA Certified Carpet Area
            </span>
            <span className="text-xs text-gray-400">• Vastu Compliant</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900">Architectural Floor Plans</h3>
        </div>

        {/* Plan Configuration Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {plans.map((p, idx) => (
            <button
              key={p.id || idx}
              onClick={() => {
                setSelectedPlanIndex(idx);
                setZoomLevel(1);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                selectedPlanIndex === idx
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {p.name.split(' - ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Viewer + Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Left: Interactive Canvas Viewport */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="relative w-full h-[450px] bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden flex items-center justify-center select-none group">
            {/* View Mode Toggle */}
            <div className="absolute top-4 left-4 z-10 flex items-center bg-white/90 backdrop-blur-md rounded-xl p-1 shadow-sm border border-gray-200">
              <button
                onClick={() => setActiveTab('2d')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === '2d' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                2D Blueprint
              </button>
              <button
                onClick={() => setActiveTab('3d')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === '3d' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                3D Cut Section
              </button>
            </div>

            {/* Canvas Zoom Controls */}
            <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-md rounded-xl p-1 shadow-sm border border-gray-200">
              <button
                onClick={handleZoomIn}
                className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-blue-600 transition"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono px-1 font-semibold text-gray-600">{Math.round(zoomLevel * 100)}%</span>
              <button
                onClick={handleZoomOut}
                className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-blue-600 transition"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={handleResetZoom}
                className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-blue-600 transition"
                title="Reset View"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Plan Image with Pan/Zoom Transform */}
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-200 ease-out p-6 cursor-grab active:cursor-grabbing"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <img
                src={plan.image}
                alt={plan.name}
                className="max-h-full max-w-full object-contain rounded-lg filter drop-shadow-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
            <span>*Dimensions are approximate and subject to architectural revisions.</span>
            <button className="flex items-center gap-1.5 text-blue-600 font-semibold hover:underline">
              <Download className="w-3.5 h-3.5" /> Download High-Res PDF
            </button>
          </div>
        </div>

        {/* Right: Technical Specs & Room Schedule */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <div>
            <h4 className="text-lg font-bold text-gray-900 mb-1">{plan.name}</h4>
            <p className="text-xs text-gray-500 mb-4">Optimized for natural cross-ventilation and sunlight.</p>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100">
                <span className="text-xs font-medium text-blue-600 block">RERA Carpet Area</span>
                <span className="text-lg font-extrabold text-blue-950">{plan.carpetAreaSqft} sq.ft</span>
                <span className="text-[10px] text-gray-500 block">({(plan.carpetAreaSqft / 9).toFixed(1)} Gaj)</span>
              </div>
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200">
                <span className="text-xs font-medium text-gray-600 block">Super Built-Up</span>
                <span className="text-lg font-extrabold text-gray-900">{plan.superBuiltUpSqft} sq.ft</span>
                <span className="text-[10px] text-gray-500 block">(Loading: 28%)</span>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                <span className="text-xs text-gray-500 block">Balconies</span>
                <span className="text-sm font-bold text-gray-800">{plan.balconies} Attached</span>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                <span className="text-xs text-gray-500 block">Orientation</span>
                <span className="text-sm font-bold text-gray-800">{plan.facing} Facing</span>
              </div>
            </div>

            {/* Room Dimensions Schedule */}
            <h5 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5 text-blue-600" /> Room Dimensions Schedule
            </h5>
            <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1">
              {plan.dimensions?.map((dim, i) => (
                <div
                  key={i}
                  onMouseEnter={() => setHighlightedRoom(dim.room)}
                  onMouseLeave={() => setHighlightedRoom(null)}
                  className={`flex items-center justify-between p-2 rounded-lg text-xs transition ${
                    highlightedRoom === dim.room ? 'bg-blue-50 text-blue-900 font-semibold' : 'bg-gray-50/70 text-gray-700'
                  }`}
                >
                  <span>{dim.room}</span>
                  <div className="text-right">
                    <span className="font-mono font-semibold">{dim.size}</span>
                    <span className="text-[10px] text-gray-400 block">{dim.area}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inquire CTA */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <button
              onClick={() => onInquire?.(plan)}
              className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 transition"
            >
              Check Availability & Pricing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
