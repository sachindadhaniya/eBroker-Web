import React, { useState, useEffect } from 'react';

export default function CgdcrFsiCalculatorWidget({ defaultPlotSqyd = 500, defaultRoadWidthMeters = 12 }) {
  const [params, setParams] = useState({
    plot_area_sqyd: defaultPlotSqyd,
    road_width_meters: defaultRoadWidthMeters,
    zone: 'R1',
    jantri_rate_sqyd: 45000,
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    calculate();
  }, [params]);

  const calculate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/urban-planning/cgdcr-fsi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const json = await res.json();
      if (!json.error) {
        setResult(json.calculation);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-card text-card-foreground my-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">📐</span>
            <h3 className="text-lg font-bold text-foreground">Gujarat CGDCR Plot FSI & Construction Calculator</h3>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Calculate permissible built-up area, ground footprint & chargeable FSI premium as per CGDCR Chapter 7.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/30">
          Official CGDCR 2024 Norms
        </span>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5 text-xs">
        <div>
          <label className="block text-muted-foreground mb-1">Plot Area (Sq.Yards / Vaar)</label>
          <input
            type="number"
            min="50"
            value={params.plot_area_sqyd}
            onChange={(e) => setParams({ ...params, plot_area_sqyd: parseFloat(e.target.value) || 0 })}
            className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <span className="text-[10px] text-muted-foreground mt-0.5 block">
            = {((params.plot_area_sqyd || 0) * 9).toLocaleString('en-IN')} Sq.Ft
          </span>
        </div>

        <div>
          <label className="block text-muted-foreground mb-1">Road Width (Meters)</label>
          <select
            value={params.road_width_meters}
            onChange={(e) => setParams({ ...params, road_width_meters: parseFloat(e.target.value) })}
            className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="7.5">Less than 9 Meters (Base FSI only)</option>
            <option value="9">9 to 12 Meters (30 to 40 ft road)</option>
            <option value="12">12 to 18 Meters (40 to 60 ft road)</option>
            <option value="18">18 to 36 Meters (60 to 120 ft road)</option>
            <option value="36">36+ Meters (TP Main Ring Road)</option>
          </select>
        </div>

        <div>
          <label className="block text-muted-foreground mb-1">Zoning Category</label>
          <select
            value={params.zone}
            onChange={(e) => setParams({ ...params, zone: e.target.value })}
            className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="R1">R1 (Residential High Density)</option>
            <option value="R2">R2 (Residential Low Density)</option>
            <option value="COMMERCIAL">Commercial / CBD Corridor</option>
            <option value="GIDC_INDUSTRIAL">GIDC Industrial Estate</option>
          </select>
        </div>

        <div>
          <label className="block text-muted-foreground mb-1">Jantri Land Rate (₹/Sq.Yd)</label>
          <input
            type="number"
            value={params.jantri_rate_sqyd}
            onChange={(e) => setParams({ ...params, jantri_rate_sqyd: parseFloat(e.target.value) || 0 })}
            className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      {/* Results Display */}
      {result && (
        <div className="mt-6 pt-5 border-t border-border grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-muted/50 rounded-xl border border-border">
            <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Base FSI</span>
            <span className="text-xl font-bold text-foreground block mt-1">{result.base_fsi}</span>
            <span className="text-[10px] text-muted-foreground">
              {result.base_builtup_area_sqft.toLocaleString('en-IN')} sq.ft free
            </span>
          </div>

          <div className="p-4 bg-muted/50 rounded-xl border border-border">
            <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Chargeable FSI</span>
            <span className="text-xl font-bold text-amber-600 dark:text-amber-400 block mt-1">+{result.chargeable_fsi}</span>
            <span className="text-[10px] text-muted-foreground">
              {result.chargeable_builtup_area_sqft.toLocaleString('en-IN')} sq.ft extra
            </span>
          </div>

          <div className="p-4 bg-muted/50 rounded-xl border border-border">
            <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Total Max Permissible FSI</span>
            <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 block mt-1">{result.total_max_fsi}</span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
              Max BUA: {result.total_max_builtup_area_sqft.toLocaleString('en-IN')} sq.ft
            </span>
          </div>

          <div className="p-4 bg-muted/50 rounded-xl border border-border">
            <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Est. Chargeable FSI Cost</span>
            <span className="text-xl font-bold text-primary block mt-1">
              {formatCurrency(result.estimated_fsi_premium_inr)}
            </span>
            <span className="text-[10px] text-muted-foreground">@ 40% of Jantri rate</span>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-4 p-3 bg-muted/40 rounded-xl border border-border text-[11px] text-muted-foreground flex flex-wrap justify-between gap-2">
          <span>Max Permissible Ground Coverage: <strong className="text-foreground">{result.ground_coverage_pct}%</strong> ({result.max_ground_footprint_sqft.toLocaleString('en-IN')} sq.ft footprint)</span>
          <span className="italic">{result.cgdcr_rule_reference}</span>
        </div>
      )}
    </div>
  );
}
