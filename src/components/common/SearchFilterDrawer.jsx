import React, { useState } from 'react';
import { 
  X, Filter, RotateCcw, Compass, MapPin, 
  Home, Building, Layers, Check, Sparkles, Shield, ChevronDown 
} from 'lucide-react';

const BHK_OPTIONS = ['1', '2', '3', '4', '5+'];
const FACING_OPTIONS = ['EAST', 'NORTH_EAST', 'NORTH', 'WEST', 'SOUTH'];
const NA_STATUS_OPTIONS = [
  { value: 'AGRICULTURAL', label: 'Agricultural (Khedut Only)' },
  { value: 'NA_RESIDENTIAL', label: 'NA - Residential (Non-Agri)' },
  { value: 'NA_COMMERCIAL', label: 'NA - Commercial' },
  { value: 'NA_INDUSTRIAL', label: 'NA - Industrial' }
];
const AREA_UNITS = [
  { value: 'sq_ft', label: 'Sq. Ft' },
  { value: 'gaj', label: 'Gaj (Sq. Yd)' },
  { value: 'guntha', label: 'Guntha' },
  { value: 'gujarat_bigha', label: 'Gujarat Bigha (Vigha)' },
  { value: 'acre', label: 'Acre' }
];

export default function SearchFilterDrawer({
  isOpen,
  onClose,
  initialFilters = {},
  onApplyFilters,
  totalResultsCount = 42
}) {
  const [filters, setFilters] = useState({
    priceMin: initialFilters.priceMin || '',
    priceMax: initialFilters.priceMax || '',
    bhk: initialFilters.bhk || [],
    propertyType: initialFilters.propertyType || 'ALL',
    naStatus: initialFilters.naStatus || '',
    facing: initialFilters.facing || [],
    vastuCompliant: initialFilters.vastuCompliant || false,
    gatedSociety: initialFilters.gatedSociety || false,
    areaUnit: initialFilters.areaUnit || 'sq_ft',
    areaMin: initialFilters.areaMin || '',
    areaMax: initialFilters.areaMax || '',
    radiusKm: initialFilters.radiusKm || 10,
  });

  if (!isOpen) return null;

  const toggleBhk = (val) => {
    setFilters(prev => ({
      ...prev,
      bhk: prev.bhk.includes(val) ? prev.bhk.filter(b => b !== val) : [...prev.bhk, val]
    }));
  };

  const toggleFacing = (dir) => {
    setFilters(prev => ({
      ...prev,
      facing: prev.facing.includes(dir) ? prev.facing.filter(f => f !== dir) : [...prev.facing, dir]
    }));
  };

  const handleReset = () => {
    setFilters({
      priceMin: '',
      priceMax: '',
      bhk: [],
      propertyType: 'ALL',
      naStatus: '',
      facing: [],
      vastuCompliant: false,
      gatedSociety: false,
      areaUnit: 'sq_ft',
      areaMin: '',
      areaMax: '',
      radiusKm: 10,
    });
  };

  const handleApply = () => {
    onApplyFilters?.(filters);
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">Search Filters</h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
              Indian Regional Facets
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Spatial Radius Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> Spatial Search Radius
              </label>
              <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                Within {filters.radiusKm} km
              </span>
            </div>
            <input
              type="range"
              min="2"
              max="50"
              step="1"
              value={filters.radiusKm}
              onChange={(e) => setFilters(prev => ({ ...prev, radiusKm: Number(e.target.value) }))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>2 km (Walking/Micro-Market)</span>
              <span>15 km</span>
              <span>50 km (Suburban/Greater)</span>
            </div>
          </div>

          {/* Property Category Tabs */}
          <div>
            <label className="text-xs font-bold text-gray-800 block mb-2">Property Category</label>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-xl text-xs font-semibold">
              {['ALL', 'RESIDENTIAL', 'COMMERCIAL', 'PLOT'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilters(prev => ({ ...prev, propertyType: cat }))}
                  className={`py-2 rounded-lg transition text-[11px] font-bold ${
                    filters.propertyType === cat
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {cat === 'ALL' ? 'All' : cat === 'RESIDENTIAL' ? 'Homes' : cat === 'COMMERCIAL' ? 'Offices' : 'Plots'}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Range (in Lakhs / Crores) */}
          <div>
            <label className="text-xs font-bold text-gray-800 block mb-2">Budget Range (₹)</label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-gray-400 block mb-1">Min Price (₹)</span>
                <input
                  type="number"
                  placeholder="e.g. 2500000 (25L)"
                  value={filters.priceMin}
                  onChange={(e) => setFilters(prev => ({ ...prev, priceMin: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-blue-500"
                />
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block mb-1">Max Price (₹)</span>
                <input
                  type="number"
                  placeholder="e.g. 15000000 (1.5 Cr)"
                  value={filters.priceMax}
                  onChange={(e) => setFilters(prev => ({ ...prev, priceMax: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-blue-500"
                />
              </div>
            </div>
          </div>

          {/* BHK Configuration Selection */}
          {filters.propertyType !== 'PLOT' && (
            <div>
              <label className="text-xs font-bold text-gray-800 block mb-2">Configuration (BHK)</label>
              <div className="flex flex-wrap gap-2">
                {BHK_OPTIONS.map((bhk) => {
                  const isSelected = filters.bhk.includes(bhk);
                  return (
                    <button
                      key={bhk}
                      type="button"
                      onClick={() => toggleBhk(bhk)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition border ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {bhk} BHK
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Regional Area Units with Calculator Engine */}
          <div>
            <label className="text-xs font-bold text-gray-800 block mb-2">Area / Size</label>
            <div className="space-y-2">
              <select
                value={filters.areaUnit}
                onChange={(e) => setFilters(prev => ({ ...prev, areaUnit: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 font-semibold focus:outline-blue-500"
              >
                {AREA_UNITS.map(u => (
                  <option key={u.value} value={u.value}>{u.label}</option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder={`Min Area in ${filters.areaUnit}`}
                  value={filters.areaMin}
                  onChange={(e) => setFilters(prev => ({ ...prev, areaMin: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-blue-500"
                />
                <input
                  type="number"
                  placeholder={`Max Area in ${filters.areaUnit}`}
                  value={filters.areaMax}
                  onChange={(e) => setFilters(prev => ({ ...prev, areaMax: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Plot / Land NA Status (Non-Agricultural Status) */}
          {(filters.propertyType === 'PLOT' || filters.propertyType === 'ALL') && (
            <div>
              <label className="text-xs font-bold text-gray-800 block mb-2 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-blue-600" /> Land Legal Status (NA)
              </label>
              <select
                value={filters.naStatus}
                onChange={(e) => setFilters(prev => ({ ...prev, naStatus: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white font-semibold focus:outline-blue-500"
              >
                <option value="">All Land Statuses</option>
                {NA_STATUS_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          )}

          {/* Facing / Vastu Orientation */}
          <div>
            <label className="text-xs font-bold text-gray-800 block mb-2 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-blue-600" /> Direction / Facing
            </label>
            <div className="flex flex-wrap gap-2">
              {FACING_OPTIONS.map((dir) => {
                const isSelected = filters.facing.includes(dir);
                return (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => toggleFacing(dir)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition border ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {dir.replace('_', '-')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vastu & Gated Society Toggles */}
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-bold text-gray-800">100% Vastu Compliant Only</span>
              </div>
              <input
                type="checkbox"
                checked={filters.vastuCompliant}
                onChange={(e) => setFilters(prev => ({ ...prev, vastuCompliant: e.target.checked }))}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </label>

            <div className="h-px bg-gray-200" />

            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-gray-800">Gated Society with 24x7 Security</span>
              </div>
              <input
                type="checkbox"
                checked={filters.gatedSociety}
                onChange={(e) => setFilters(prev => ({ ...prev, gatedSociety: e.target.checked }))}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </label>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-5 border-t border-gray-100 bg-gray-50 flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-200 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 transition flex items-center justify-center gap-2"
          >
            <span>Show Matching Properties</span>
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px]">
              {totalResultsCount} Results
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
