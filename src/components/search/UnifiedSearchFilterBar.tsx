import React, { useState } from 'react';
import {
  Search, MapPin, SlidersHorizontal, Bell, Check, ChevronDown,
  Building2, Home, Landmark, ShieldCheck, Sparkles, Filter
} from 'lucide-react';
import SavedSearchModal from './SavedSearchModal';

interface Props {
  onSearchChange: (filters: Record<string, any>) => void;
  initialFilters?: Record<string, any>;
  totalCount?: number;
}

export const UnifiedSearchFilterBar: React.FC<Props> = ({
  onSearchChange,
  initialFilters = {},
  totalCount = 0,
}) => {
  const [vertical, setVertical] = useState<string>(initialFilters.vertical || 'BUY');
  const [city, setCity] = useState<string>(initialFilters.city || 'Mumbai');
  const [query, setQuery] = useState<string>(initialFilters.q || '');
  const [selectedBhk, setSelectedBhk] = useState<string[]>(
    initialFilters.bhk ? String(initialFilters.bhk).split(',') : []
  );
  const [priceBracket, setPriceBracket] = useState<string>(initialFilters.price_bracket || 'ALL');
  const [areaUnit, setAreaUnit] = useState<string>(initialFilters.area_unit || 'sq_ft');
  const [reraOnly, setReraOnly] = useState<boolean>(Boolean(initialFilters.rera_verified_only));
  const [sortBy, setSortBy] = useState<string>(initialFilters.sort_by || 'relevance');

  const [isAlertModalOpen, setIsAlertModalOpen] = useState<boolean>(false);

  const verticals = [
    { id: 'BUY', label: 'Buy' },
    { id: 'RENT', label: 'Rent' },
    { id: 'NEW_PROJECTS', label: 'New Projects' },
    { id: 'COMMERCIAL', label: 'Commercial' },
    { id: 'PLOTS', label: 'Plots / Land' },
  ];

  const bhkOptions = ['1', '2', '3', '4', '5'];

  const priceBrackets = [
    { id: 'ALL', label: 'Any Budget', min: null, max: null },
    { id: 'U50L', label: 'Under ₹50 Lacs', min: null, max: 5000000 },
    { id: '50L-1CR', label: '₹50L - ₹1 Cr', min: 5000000, max: 10000000 },
    { id: '1CR-2CR', label: '₹1 Cr - ₹2 Cr', min: 10000000, max: 20000000 },
    { id: 'A2CR', label: 'Above ₹2 Cr', min: 20000000, max: null },
  ];

  const handleApply = (overrides: Record<string, any> = {}) => {
    const currentBracket = priceBrackets.find((b) => b.id === (overrides.price_bracket || priceBracket));

    const payload = {
      vertical: overrides.vertical || vertical,
      city: overrides.city !== undefined ? overrides.city : city,
      q: overrides.q !== undefined ? overrides.q : query,
      bhk: (overrides.bhk || selectedBhk).join(','),
      price_min: currentBracket?.min ?? null,
      price_max: currentBracket?.max ?? null,
      area_unit: overrides.area_unit || areaUnit,
      rera_verified_only: overrides.reraOnly !== undefined ? overrides.reraOnly : reraOnly,
      sort_by: overrides.sortBy || sortBy,
    };

    onSearchChange(payload);
  };

  const toggleBhk = (bhk: string) => {
    const updated = selectedBhk.includes(bhk)
      ? selectedBhk.filter((b) => b !== bhk)
      : [...selectedBhk, bhk];
    setSelectedBhk(updated);
    handleApply({ bhk: updated });
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-200 shadow-xl p-4 md:p-6 space-y-4">
      {/* Top: Vertical Selector */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 p-1 bg-gray-100/80 rounded-2xl">
          {verticals.map((v) => (
            <button
              key={v.id}
              onClick={() => {
                setVertical(v.id);
                handleApply({ vertical: v.id });
              }}
              className={`py-2 px-4 rounded-xl text-xs font-bold transition ${
                vertical === v.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Save Search Button */}
        <button
          onClick={() => setIsAlertModalOpen(true)}
          className="py-2 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition border border-blue-200"
        >
          <Bell className="w-3.5 h-3.5" /> Save Search & Get Alerts
        </button>
      </div>

      {/* Middle: Search Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* City Input */}
        <div className="md:col-span-3 relative">
          <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onBlur={() => handleApply()}
            placeholder="City (e.g. Mumbai)"
            className="w-full pl-9 pr-3 py-2.5 border rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Query Input */}
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleApply()}
            placeholder="Search localities, landmarks, builder projects (e.g. Bandra West)"
            className="w-full pl-9 pr-3 py-2.5 border rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Search Submit */}
        <div className="md:col-span-3">
          <button
            onClick={() => handleApply()}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-1.5"
          >
            <Search className="w-4 h-4" /> Search {totalCount > 0 ? `(${totalCount.toLocaleString()})` : ''}
          </button>
        </div>
      </div>

      {/* Bottom Filter Chips: BHK, Budget, RERA, Regional Area */}
      <div className="flex items-center justify-between flex-wrap gap-3 pt-2 text-xs">
        {/* BHK Chips */}
        <div className="flex items-center gap-1">
          <span className="text-gray-400 font-semibold mr-1">BHK:</span>
          {bhkOptions.map((b) => (
            <button
              key={b}
              onClick={() => toggleBhk(b)}
              className={`py-1 px-3 rounded-lg border font-bold transition ${
                selectedBhk.includes(b)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {b} BHK
            </button>
          ))}
        </div>

        {/* Budget Pills */}
        <div className="flex items-center gap-1 overflow-x-auto">
          <span className="text-gray-400 font-semibold mr-1">Budget:</span>
          {priceBrackets.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPriceBracket(p.id);
                handleApply({ price_bracket: p.id });
              }}
              className={`py-1 px-2.5 rounded-lg border font-semibold whitespace-nowrap transition ${
                priceBracket === p.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Right side toggles: RERA & Area Unit */}
        <div className="flex items-center gap-3 ml-auto">
          {/* RERA verified only */}
          <label className="flex items-center gap-1.5 cursor-pointer font-bold text-gray-700 select-none">
            <input
              type="checkbox"
              checked={reraOnly}
              onChange={(e) => {
                setReraOnly(e.target.checked);
                handleApply({ reraOnly: e.target.checked });
              }}
              className="w-4 h-4 text-emerald-600 rounded"
            />
            <span className="text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> RERA Only
            </span>
          </label>

          {/* Area Unit Switcher */}
          <select
            value={areaUnit}
            onChange={(e) => {
              setAreaUnit(e.target.value);
              handleApply({ area_unit: e.target.value });
            }}
            className="p-1 border rounded-lg bg-white text-gray-700 font-semibold"
          >
            <option value="sq_ft">Sq.Ft</option>
            <option value="vaar">Vaar (Gaj)</option>
            <option value="vigha">Vigha</option>
            <option value="sq_yd">Sq.Yards</option>
          </select>

          {/* Sort By Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              handleApply({ sortBy: e.target.value });
            }}
            className="p-1 border rounded-lg bg-white text-gray-700 font-bold"
          >
            <option value="relevance">Sort: Recommended Ranking</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="date_desc">Newest First</option>
          </select>
        </div>
      </div>

      {/* Saved Search Modal */}
      <SavedSearchModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        currentFilters={{
          vertical,
          city,
          q: query,
          bhk: selectedBhk,
          price_bracket: priceBracket,
          area_unit: areaUnit,
          rera_verified_only: reraOnly,
        }}
      />
    </div>
  );
};

export default UnifiedSearchFilterBar;
