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
      <div className="bg-card text-card-foreground border-s border-border w-full max-w-md h-full flex flex-col shadow-card animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">Search Filters</h3>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
              Indian Regional Facets
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Spatial Radius Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-primary" /> Spatial Search Radius
              </label>
              <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-lg">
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
              className="w-full accent-[hsl(var(--primary))] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>2 km (Walking/Micro-Market)</span>
              <span>15 km</span>
              <span>50 km (Suburban/Greater)</span>
            </div>
          </div>

          {/* Property Category Tabs */}
          <div>
            <label className="text-xs font-bold text-foreground block mb-2">Property Category</label>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-muted rounded-xl text-xs font-semibold">
              {['ALL', 'RESIDENTIAL', 'COMMERCIAL', 'PLOT'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilters(prev => ({ ...prev, propertyType: cat }))}
                  className={`py-2 rounded-lg transition text-[11px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    filters.propertyType === cat
                      ? 'bg-card text-primary shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {cat === 'ALL' ? 'All' : cat === 'RESIDENTIAL' ? 'Homes' : cat === 'COMMERCIAL' ? 'Offices' : 'Plots'}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Range (in Lakhs / Crores) */}
          <div>
            <label className="text-xs font-bold text-foreground block mb-2">Budget Range (₹)</label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-muted-foreground block mb-1">Min Price (₹)</span>
                <input
                  type="number"
                  placeholder="e.g. 2500000 (25L)"
                  value={filters.priceMin}
                  onChange={(e) => setFilters(prev => ({ ...prev, priceMin: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block mb-1">Max Price (₹)</span>
                <input
                  type="number"
                  placeholder="e.g. 15000000 (1.5 Cr)"
                  value={filters.priceMax}
                  onChange={(e) => setFilters(prev => ({ ...prev, priceMax: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          </div>

          {/* BHK Configuration Selection */}
          {filters.propertyType !== 'PLOT' && (
            <div>
              <label className="text-xs font-bold text-foreground block mb-2">Configuration (BHK)</label>
              <div className="flex flex-wrap gap-2">
                {BHK_OPTIONS.map((bhk) => {
                  const isSelected = filters.bhk.includes(bhk);
                  return (
                    <button
                      key={bhk}
                      type="button"
                      onClick={() => toggleBhk(bhk)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                          : 'bg-background text-foreground border-border hover:bg-muted'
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
            <label className="text-xs font-bold text-foreground block mb-2">Area / Size</label>
            <div className="space-y-2">
              <select
                value={filters.areaUnit}
                onChange={(e) => setFilters(prev => ({ ...prev, areaUnit: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <input
                  type="number"
                  placeholder={`Max Area in ${filters.areaUnit}`}
                  value={filters.areaMax}
                  onChange={(e) => setFilters(prev => ({ ...prev, areaMax: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          </div>

          {/* Plot / Land NA Status (Non-Agricultural Status) */}
          {(filters.propertyType === 'PLOT' || filters.propertyType === 'ALL') && (
            <div>
              <label className="text-xs font-bold text-foreground mb-2 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-primary" /> Land Legal Status (NA)
              </label>
              <select
                value={filters.naStatus}
                onChange={(e) => setFilters(prev => ({ ...prev, naStatus: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background text-foreground font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            <label className="text-xs font-bold text-foreground mb-2 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-primary" /> Direction / Facing
            </label>
            <div className="flex flex-wrap gap-2">
              {FACING_OPTIONS.map((dir) => {
                const isSelected = filters.facing.includes(dir);
                return (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => toggleFacing(dir)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? 'bg-success text-success-foreground border-success shadow-xs'
                        : 'bg-background text-foreground border-border hover:bg-muted'
                    }`}
                  >
                    {dir.replace('_', '-')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vastu & Gated Society Toggles */}
          <div className="bg-muted/50 rounded-2xl p-4 border border-border space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-warning" />
                <span className="text-xs font-bold text-foreground">100% Vastu Compliant Only</span>
              </div>
              <input
                type="checkbox"
                checked={filters.vastuCompliant}
                onChange={(e) => setFilters(prev => ({ ...prev, vastuCompliant: e.target.checked }))}
                className="w-4 h-4 accent-[hsl(var(--primary))] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>

            <div className="h-px bg-border" />

            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-success" />
                <span className="text-xs font-bold text-foreground">Gated Society with 24x7 Security</span>
              </div>
              <input
                type="checkbox"
                checked={filters.gatedSociety}
                onChange={(e) => setFilters(prev => ({ ...prev, gatedSociety: e.target.checked }))}
                className="w-4 h-4 accent-[hsl(var(--primary))] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-5 border-t border-border bg-muted/40 flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted flex items-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 transition flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Show Matching Properties</span>
            <span className="bg-primary-foreground/20 px-2 py-0.5 rounded-full text-[10px]">
              {totalResultsCount} Results
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
