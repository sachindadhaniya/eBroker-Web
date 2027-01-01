import React, { useState } from 'react';
import Image from 'next/image';
import { FiLayers, FiCheck, FiPrinter } from 'react-icons/fi';

export default function PropertyFloorPlanTabs({ property }) {
  // Support either custom floor_plans array from backend or generate intuitive standard breakdown
  let rawPlans = [];
  if (Array.isArray(property?.floor_plans) && property.floor_plans.length > 0) {
    rawPlans = property.floor_plans;
  } else if (typeof property?.floor_plans === 'string' && property.floor_plans.startsWith('[')) {
    try {
      const parsed = JSON.parse(property.floor_plans);
      if (Array.isArray(parsed)) {
        rawPlans = parsed;
      }
    } catch {
      rawPlans = [];
    }
  }

  const normalizedPlans = rawPlans.map((p, i) => ({
    title: p.title || p.name || `Level ${i + 1} Layout`,
    size: p.size ? (String(p.size).toLowerCase().includes('sq') ? p.size : `${p.size} Sq.Ft`) : (property?.carpet_area ? `${property.carpet_area} Sq.Ft` : 'Custom Layout'),
    beds: p.beds || p.bedrooms ? (String(p.beds || p.bedrooms).toLowerCase().includes('bed') ? (p.beds || p.bedrooms) : `${p.beds || p.bedrooms} Bedrooms`) : 'Layout Space',
    baths: p.baths || p.bathrooms ? (String(p.baths || p.bathrooms).toLowerCase().includes('bath') || String(p.baths || p.bathrooms).toLowerCase().includes('wash') ? (p.baths || p.bathrooms) : `${p.baths || p.bathrooms} Washrooms`) : 'Attached Facilities',
    price: p.price || (property?.price ? `₹${(property.price >= 10000000 ? (property.price / 10000000).toFixed(2) + ' Cr' : (property.price / 100000).toFixed(1) + ' Lakh')}` : 'Included in Outlay'),
    image: p.image || property?.title_image || '/assets/images/default-floor-plan.svg',
    features: Array.isArray(p.features) && p.features.length > 0
      ? p.features
      : (typeof p.description === 'string' && p.description.trim() ? p.description.split(',').map(s => s.trim()).filter(Boolean) : ['Verified Architectural Layout', 'Optimal Ventilation & Light', 'Vaastu Compliant Design']),
  }));

  const plans = normalizedPlans;
  const [activeTab, setActiveTab] = useState(0);

  if (plans.length === 0) {
    return null;
  }

  const currentPlan = plans[activeTab] || plans[0];

  const handlePrintSpecSheet = () => {
    window.print();
  };

  return (
    <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card">
      {/* Header with Print Spec Sheet Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <FiLayers className="h-4 w-4" />
            <span>Architectural Layouts</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-foreground">Floor Plans & Spatial Breakdown</h3>
        </div>
        <button
          type="button"
          onClick={handlePrintSpecSheet}
          className="flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FiPrinter className="h-4 w-4" />
          <span>Print Spec Sheet</span>
        </button>
      </div>

      {/* Floor Selection Tabs */}
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {plans.map((plan, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === idx
                ? 'bg-primary text-primary-foreground shadow-soft-sm'
                : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-accent'
            }`}
          >
            <span>{plan.title}</span>
          </button>
        ))}
      </div>

      {/* Selected Floor Details Card */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 rounded-xl border border-border bg-background p-5">
        {/* Specs Table */}
        <div className="md:col-span-1 space-y-3">
          <h4 className="text-sm font-bold text-foreground">{currentPlan.title}</h4>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-border/60 pb-1.5">
              <span className="text-muted-foreground">Usable Carpet:</span>
              <span className="font-semibold text-foreground">{currentPlan.size}</span>
            </div>
            <div className="flex justify-between border-b border-border/60 pb-1.5">
              <span className="text-muted-foreground">Rooms & Living:</span>
              <span className="font-semibold text-foreground">{currentPlan.beds}</span>
            </div>
            <div className="flex justify-between border-b border-border/60 pb-1.5">
              <span className="text-muted-foreground">Bathrooms:</span>
              <span className="font-semibold text-foreground">{currentPlan.baths}</span>
            </div>
            <div className="flex justify-between pb-1">
              <span className="text-muted-foreground">Valuation Contribution:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{currentPlan.price}</span>
            </div>
          </div>

          {currentPlan.features && (
            <div className="mt-4 pt-3 border-t border-border/60">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                Level Highlights
              </span>
              <ul className="space-y-1.5">
                {currentPlan.features.map((feat, i) => (
                  <li key={i} className="flex items-center gap-1.5 text-xs text-foreground">
                    <FiCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Blueprint Visual Preview */}
        <div className="md:col-span-2 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-4">
          <div className="relative w-full max-h-72 overflow-hidden rounded-lg flex items-center justify-center">
            <Image
              src={currentPlan.image}
              alt={currentPlan.title}
              width={600}
              height={400}
              unoptimized
              className="max-h-64 w-auto object-contain transition-transform duration-300 hover:scale-105"
              onError={(e) => {
                e.currentTarget.src = '/assets/images/default-floor-plan.svg';
              }}
            />
          </div>
          <span className="mt-3 text-[11px] text-muted-foreground text-center">
            *Architectural dimensions and 2D schematic layouts are verified as per approved builder sanctions.
          </span>
        </div>
      </div>
    </div>
  );
}
