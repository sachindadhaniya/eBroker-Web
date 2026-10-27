import React, { useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Download, Layers, Ruler, CheckCircle2 } from 'lucide-react';

const SAMPLE_PLANS = [
  {
    id: '2bhk-opt1',
    name: '2 BHK - Smart Luxury',
    carpetAreaSqft: 785,
    superBuiltUpSqft: 1080,
    balconies: 2,
    bathrooms: 2,
    facing: 'East',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    dimensions: [
      { room: 'Living / Dining', size: "18'0\" x 11'6\"", area: '207 sq.ft' },
      { room: 'Master Bedroom', size: "12'0\" x 13'6\"", area: '162 sq.ft' },
      { room: 'Bedroom 2', size: "11'0\" x 11'0\"", area: '121 sq.ft' },
      { room: 'Kitchen', size: "8'0\" x 10'0\"", area: '80 sq.ft' },
      { room: 'Balcony 1', size: "5'0\" x 10'6\"", area: '52 sq.ft' }
    ]
  },
  {
    id: '3bhk-opt1',
    name: '3 BHK - Grande Vista',
    carpetAreaSqft: 1120,
    superBuiltUpSqft: 1540,
    balconies: 3,
    bathrooms: 3,
    facing: 'North-East',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    dimensions: [
      { room: 'Living Room', size: "20'0\" x 14'0\"", area: '280 sq.ft' },
      { room: 'Master Suite', size: "14'0\" x 15'0\"", area: '210 sq.ft' },
      { room: 'Bedroom 2', size: "12'0\" x 12'0\"", area: '144 sq.ft' },
      { room: 'Bedroom 3', size: "11'0\" x 12'0\"", area: '132 sq.ft' },
      { room: 'Kitchen & Utility', size: "10'0\" x 11'0\"", area: '110 sq.ft' },
      { room: 'Deck Balcony', size: "6'0\" x 14'0\"", area: '84 sq.ft' }
    ]
  },
  {
    id: '4bhk-opt1',
    name: '4 BHK - Royal Penthouse',
    carpetAreaSqft: 1850,
    superBuiltUpSqft: 2450,
    balconies: 4,
    bathrooms: 4,
    facing: 'East',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    dimensions: [
      { room: 'Formal Living & Dining', size: "26'0\" x 16'0\"", area: '416 sq.ft' },
      { room: 'Master Presidential Suite', size: "16'0\" x 18'0\"", area: '288 sq.ft' },
      { room: 'Bedroom 2', size: "14'0\" x 14'0\"", area: '196 sq.ft' },
      { room: 'Bedroom 3', size: "13'0\" x 14'0\"", area: '182 sq.ft' },
      { room: 'Guest Bedroom', size: "12'0\" x 12'0\"", area: '144 sq.ft' },
      { room: 'Designer Kitchen & Store', size: "12'0\" x 13'0\"", area: '156 sq.ft' }
    ]
  }
];

export default function FloorPlanViewer({ plans = SAMPLE_PLANS, onInquire }) {
  const [selectedPlanIndex, setSelectedPlanIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [activeTab, setActiveTab] = useState('2d'); // '2d' or '3d'
  const [highlightedRoom, setHighlightedRoom] = useState(null);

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
