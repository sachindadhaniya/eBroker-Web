import React, { useState } from 'react';
import Image from 'next/image';

export interface ComparisonItem {
  id: number;
  type: 'property' | 'project';
  title: string;
  title_image?: string;
  city: string;
  address: string;
  price: number;
  price_formatted: string;
  rate_per_sqft_formatted: string;
  bhk: string;
  carpet_area_sqft: number;
  builtup_area_sqft: number;
  furnishing_status: string;
  facing: string;
  vastu_compliant: boolean;
  gated_society: boolean;
  rera_number?: string;
  is_rera_verified: boolean;
  maintenance_monthly: number;
  posted_by: string;
}

export interface DimensionRow {
  label: string;
  values: string[];
}

export interface DimensionCategory {
  category: string;
  rows: DimensionRow[];
}

interface MultiPropertyComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ComparisonItem[];
  dimensions: DimensionCategory[];
  highlights?: Record<number, string[]>;
  onRemoveItem?: (id: number) => void;
}

export const MultiPropertyComparisonModal: React.FC<MultiPropertyComparisonModalProps> = ({
  isOpen,
  onClose,
  items,
  dimensions,
  highlights = {},
  onRemoveItem,
}) => {
  const [activeTab, setActiveTab] = useState<string>('ALL');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-70 flex items-center justify-center p-3 sm:p-6 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-600 text-white">
                4-Way Side-by-Side
              </span>
              <h2 className="text-xl font-bold text-gray-900">Multi-Property Comparison Matrix</h2>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Comparing {items.length} of 4 selected listings across specifications, legal checks & valuation.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-800 shadow-sm transition"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-auto flex-1 p-6">
          <div className="min-w-[700px]">
            {/* Top Cards Row */}
            <div className="grid grid-cols-5 gap-4 pb-6 border-b border-gray-200 sticky top-0 bg-white z-10">
              <div className="col-span-1 flex flex-col justify-end pb-2">
                <span className="text-xs uppercase font-bold text-gray-400 tracking-wider">Property Card</span>
              </div>
              {items.map((item) => (
                <div key={item.id} className="col-span-1 bg-gray-50 rounded-xl p-3 border border-gray-200 relative group flex flex-col justify-between">
                  {onRemoveItem && (
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="absolute top-2 right-2 bg-white/80 hover:bg-red-50 text-gray-400 hover:text-red-500 w-6 h-6 rounded-full text-xs flex items-center justify-center shadow transition"
                      title="Remove from comparison"
                    >
                      ✕
                    </button>
                  )}

                  <div>
                    <div className="w-full h-24 bg-gray-200 rounded-lg overflow-hidden relative mb-2">
                      {item.title_image ? (
                        <img
                          src={item.title_image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Image</div>
                      )}
                      {item.is_rera_verified && (
                        <span className="absolute bottom-1 left-1 bg-green-600 text-white text-[10px] px-1.5 py-0.5 rounded font-bold shadow">
                          ✓ RERA
                        </span>
                      )}
                    </div>
                    <h4 className="font-semibold text-gray-900 text-xs line-clamp-1">{item.title}</h4>
                    <p className="text-[11px] text-gray-500">{item.city}</p>
                  </div>

                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <p className="text-sm font-extrabold text-blue-700">{item.price_formatted}</p>
                    {highlights[item.id] && highlights[item.id].length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {highlights[item.id].map((badge, idx) => (
                          <span key={idx} className="bg-amber-100 text-amber-800 text-[9px] px-1.5 py-0.2 rounded font-semibold">
                            ★ {badge}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {/* Fill remaining empty columns if < 4 */}
              {Array.from({ length: Math.max(0, 4 - items.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="col-span-1 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center p-4 text-center text-gray-400 text-xs">
                  <span>+ Empty Slot</span>
                  <span className="text-[10px] text-gray-400 mt-1">Add property to compare</span>
                </div>
              ))}
            </div>

            {/* Matrix Categories & Rows */}
            {dimensions.map((category, catIdx) => (
              <div key={catIdx} className="mt-6">
                <div className="bg-gray-100/80 px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wide text-gray-700 mb-3">
                  {category.category}
                </div>
                <div className="space-y-1">
                  {category.rows.map((row, rowIdx) => (
                    <div
                      key={rowIdx}
                      className={`grid grid-cols-5 gap-4 px-4 py-2.5 rounded-lg text-xs items-center ${
                        rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/60'
                      }`}
                    >
                      <div className="col-span-1 font-medium text-gray-500">{row.label}</div>
                      {row.values.map((val, valIdx) => (
                        <div key={valIdx} className="col-span-1 font-semibold text-gray-800 break-words">
                          {val}
                        </div>
                      ))}
                      {Array.from({ length: Math.max(0, 4 - row.values.length) }).map((_, i) => (
                        <div key={`empty-val-${i}`} className="col-span-1 text-gray-300">-</div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Export or share side-by-side specs with family or financial advisors.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg shadow-sm transition"
            >
              Print / PDF
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow transition"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiPropertyComparisonModal;
