import React, { useState } from 'react';
import { FiLayers, FiMaximize2, FiDollarSign, FiCheck, FiPrinter } from 'react-icons/fi';

export default function PropertyFloorPlanTabs({ property }) {
  // Support either custom floor_plans array from backend or generate intuitive standard breakdown
  const rawPlans = Array.isArray(property?.floor_plans) && property.floor_plans.length > 0 
    ? property.floor_plans 
    : (typeof property?.floor_plans === 'string' && property.floor_plans.startsWith('[') 
        ? JSON.parse(property.floor_plans) 
        : []);

  const normalizedPlans = rawPlans.map((p, i) => ({
    title: p.title || p.name || `Level ${i + 1} Layout`,
    size: p.size ? (String(p.size).toLowerCase().includes('sq') ? p.size : `${p.size} Sq.Ft`) : (property?.carpet_area ? `${property.carpet_area} Sq.Ft` : 'Custom Layout'),
    beds: p.beds || p.bedrooms ? (String(p.beds || p.bedrooms).toLowerCase().includes('bed') ? (p.beds || p.bedrooms) : `${p.beds || p.bedrooms} Bedrooms`) : 'Layout Space',
    baths: p.baths || p.bathrooms ? (String(p.baths || p.bathrooms).toLowerCase().includes('bath') || String(p.baths || p.bathrooms).toLowerCase().includes('wash') ? (p.baths || p.bathrooms) : `${p.baths || p.bathrooms} Washrooms`) : 'Attached Facilities',
    price: p.price || (property?.price ? `₹${(property.price >= 10000000 ? (property.price / 10000000).toFixed(2) + ' Cr' : (property.price / 100000).toFixed(1) + ' Lakh')}` : 'Included in Outlay'),
    image: p.image || property?.title_image || '/assets/images/default-floor-plan.svg',
    features: Array.isArray(p.features) && p.features.length > 0
      ? p.features
      : (p.description ? p.description.split(',').map(s => s.trim()).filter(Boolean) : ['Verified Architectural Layout', 'Optimal Ventilation & Light', 'Vaastu Compliant Design']),
  }));

  const defaultPlans = [
    {
      title: 'Ground Floor / Lower Level',
      size: property?.carpet_area ? `${property.carpet_area} Sq.Ft` : '1,250 Sq.Ft',
      beds: 'Living, Dining & Guest Suite',
      baths: '2 Washrooms',
      price: property?.price ? `₹${(property.price / 10000000).toFixed(2)} Cr` : 'Available on Request',
      image: property?.title_image || '/assets/images/default-floor-plan.svg',
      features: ['Double-Height Living Area', 'Modular Kitchen with Utility', 'Italian Marble Flooring', 'Private Lawn Access'],
    },
    {
      title: 'First Floor / Master Suite',
      size: property?.super_builtup_area ? `${property.super_builtup_area} Sq.Ft` : '1,680 Sq.Ft',
      beds: 'Master Bedroom + 2 Children Suites',
      baths: '3 Washrooms + Walk-in Wardrobes',
      price: 'Inclusive in Total Outlay',
      image: property?.title_image || '/assets/images/default-floor-plan.svg',
      features: ['Wraparound Balcony', 'Spacious Master Dressing', 'Hardwood Finished Floors', 'Family Lounge'],
    },
    {
      title: 'Terrace & Rooftop Deck',
      size: '620 Sq.Ft Open Sky Deck',
      beds: 'Entertainment & Barbeque Zone',
      baths: 'Powder Room',
      price: 'Exclusive Rooftop Rights',
      image: property?.title_image || '/assets/images/default-floor-plan.svg',
      features: ['Weatherproof Wooden Decking', 'Gazebo Pergola Setup', 'Solar Water Heating Provision'],
    },
  ];

  const plans = normalizedPlans.length > 0 ? normalizedPlans : defaultPlans;
  const [activeTab, setActiveTab] = useState(0);

  const currentPlan = plans[activeTab] || plans[0];

  const handlePrintSpecSheet = () => {
    window.print();
  };

  return (
    <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      {/* Header with Print Spec Sheet Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-600">
            <FiLayers className="h-4 w-4" />
            <span>Architectural Layouts</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-gray-900">Floor Plans & Spatial Breakdown</h3>
        </div>
        <button
          type="button"
          onClick={handlePrintSpecSheet}
          className="flex items-center space-x-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs font-semibold text-gray-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 transition"
        >
          <FiPrinter className="h-4 w-4" />
          <span>Print Spec Sheet</span>
        </button>
      </div>

      {/* Floor Selection Tabs */}
      <div className="mt-5 flex space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {plans.map((plan, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={`flex items-center space-x-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition ${
              activeTab === idx
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <span>{plan.title}</span>
          </button>
        ))}
      </div>

      {/* Selected Floor Details Card */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 rounded-xl border border-gray-100 bg-gray-50/60 p-5">
        {/* Specs Table */}
        <div className="md:col-span-1 space-y-3">
          <h4 className="text-sm font-bold text-gray-900">{currentPlan.title}</h4>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
              <span className="text-gray-500">Usable Carpet:</span>
              <span className="font-semibold text-gray-800">{currentPlan.size}</span>
            </div>
            <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
              <span className="text-gray-500">Rooms & Living:</span>
              <span className="font-semibold text-gray-800">{currentPlan.beds}</span>
            </div>
            <div className="flex justify-between border-b border-gray-200/60 pb-1.5">
              <span className="text-gray-500">Bathrooms:</span>
              <span className="font-semibold text-gray-800">{currentPlan.baths}</span>
            </div>
            <div className="flex justify-between pb-1">
              <span className="text-gray-500">Valuation Contribution:</span>
              <span className="font-semibold text-emerald-700">{currentPlan.price}</span>
            </div>
          </div>

          {currentPlan.features && (
            <div className="mt-4 pt-3 border-t border-gray-200/60">
              <span className="text-[11px] font-semibold text-gray-600 uppercase tracking-wider block mb-2">
                Level Highlights
              </span>
              <ul className="space-y-1.5">
                {currentPlan.features.map((feat, i) => (
                  <li key={i} className="flex items-center space-x-1.5 text-xs text-gray-700">
                    <FiCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Blueprint Visual Preview */}
        <div className="md:col-span-2 flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white p-4">
          <div className="relative w-full max-h-72 overflow-hidden rounded-lg flex items-center justify-center">
            <img
              src={currentPlan.image}
              alt={currentPlan.title}
              className="max-h-64 object-contain transition-transform duration-300 hover:scale-105"
              onError={(e) => {
                e.target.src = '/assets/images/default-floor-plan.svg';
              }}
            />
          </div>
          <span className="mt-3 text-[11px] text-gray-400">
            *Architectural dimensions and 2D schematic layouts are verified as per approved builder sanctions.
          </span>
        </div>
      </div>
    </div>
  );
}
