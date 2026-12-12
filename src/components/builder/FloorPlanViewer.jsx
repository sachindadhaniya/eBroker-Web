import React, { useState } from 'react';
import Image from 'next/image';
import { ZoomIn, ZoomOut, Maximize2, Download, Layers, Ruler, CheckCircle2 } from 'lucide-react';

export default function FloorPlanViewer({ plans = [], onInquire }) {
  const [selectedPlanIndex, setSelectedPlanIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [activeTab, setActiveTab] = useState('2d'); // '2d' or '3d'
  const [highlightedRoom, setHighlightedRoom] = useState(null);

  if (!plans || plans.length === 0) {
    return (
      <div className="p-12 text-center bg-muted/50 rounded-2xl border border-border space-y-3">
        <div className="p-3 bg-amber-500/15 text-amber-600 dark:text-amber-400 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
          <Layers className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-foreground">No Floor Plans Uploaded Yet</h3>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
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
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card overflow-hidden p-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" /> RERA Certified Carpet Area
            </span>
            <span className="text-xs text-muted-foreground">• Vastu Compliant</span>
          </div>
          <h3 className="text-xl font-bold text-foreground">Architectural Floor Plans</h3>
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
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                selectedPlanIndex === idx
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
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
          <div className="relative w-full h-[450px] bg-muted/40 rounded-2xl border border-border overflow-hidden flex items-center justify-center select-none group">
            {/* View Mode Toggle */}
            <div className="absolute top-4 start-4 z-10 flex items-center bg-card/90 backdrop-blur-md rounded-xl p-1 shadow-sm border border-border">
              <button
                onClick={() => setActiveTab('2d')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  activeTab === '2d' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                2D Blueprint
              </button>
              <button
                onClick={() => setActiveTab('3d')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  activeTab === '3d' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                3D Cut Section
              </button>
            </div>

            {/* Canvas Zoom Controls */}
            <div className="absolute bottom-4 end-4 z-10 flex items-center gap-1.5 bg-card/90 backdrop-blur-md rounded-xl p-1 shadow-sm border border-border">
              <button
                onClick={handleZoomIn}
                className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono px-1 font-semibold text-muted-foreground">{Math.round(zoomLevel * 100)}%</span>
              <button
                onClick={handleZoomOut}
                className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={handleResetZoom}
                className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              <Image
                src={plan.image}
                alt={plan.name}
                width={800}
                height={600}
                unoptimized
                className="max-h-full max-w-full w-auto h-auto object-contain rounded-lg filter drop-shadow-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
            <span>*Dimensions are approximate and subject to architectural revisions.</span>
            <button className="flex items-center gap-1.5 text-primary font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              <Download className="w-3.5 h-3.5" /> Download High-Res PDF
            </button>
          </div>
        </div>

        {/* Right: Technical Specs & Room Schedule */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <div>
            <h4 className="text-lg font-bold text-foreground mb-1">{plan.name}</h4>
            <p className="text-xs text-muted-foreground mb-4">Optimized for natural cross-ventilation and sunlight.</p>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20">
                <span className="text-xs font-medium text-primary block">RERA Carpet Area</span>
                <span className="text-lg font-extrabold text-foreground">{plan.carpetAreaSqft} sq.ft</span>
                <span className="text-[10px] text-muted-foreground block">({(plan.carpetAreaSqft / 9).toFixed(1)} Gaj)</span>
              </div>
              <div className="p-3.5 rounded-xl bg-muted/50 border border-border">
                <span className="text-xs font-medium text-muted-foreground block">Super Built-Up</span>
                <span className="text-lg font-extrabold text-foreground">{plan.superBuiltUpSqft} sq.ft</span>
                <span className="text-[10px] text-muted-foreground block">(Loading: 28%)</span>
              </div>
              <div className="p-3.5 rounded-xl bg-muted/50 border border-border">
                <span className="text-xs text-muted-foreground block">Balconies</span>
                <span className="text-sm font-bold text-foreground">{plan.balconies} Attached</span>
              </div>
              <div className="p-3.5 rounded-xl bg-muted/50 border border-border">
                <span className="text-xs text-muted-foreground block">Orientation</span>
                <span className="text-sm font-bold text-foreground">{plan.facing} Facing</span>
              </div>
            </div>

            {/* Room Dimensions Schedule */}
            <h5 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5 text-primary" /> Room Dimensions Schedule
            </h5>
            <div className="space-y-1.5 max-h-[190px] overflow-y-auto pe-1">
              {plan.dimensions?.map((dim, i) => (
                <div
                  key={i}
                  onMouseEnter={() => setHighlightedRoom(dim.room)}
                  onMouseLeave={() => setHighlightedRoom(null)}
                  className={`flex items-center justify-between p-2 rounded-lg text-xs transition ${
                    highlightedRoom === dim.room ? 'bg-primary/10 text-primary font-semibold' : 'bg-muted/50 text-foreground'
                  }`}
                >
                  <span>{dim.room}</span>
                  <div className="text-end">
                    <span className="font-mono font-semibold">{dim.size}</span>
                    <span className="text-[10px] text-muted-foreground block">{dim.area}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inquire CTA */}
          <div className="mt-6 pt-4 border-t border-border">
            <button
              onClick={() => onInquire?.(plan)}
              className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Check Availability & Pricing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
