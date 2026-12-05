"use client";

import React, { useEffect, useState } from "react";
import { Sun, Zap, Leaf, ThermometerSun, BatteryCharging, Droplets, Building2, Receipt } from "lucide-react";
import { getApiBaseUrl } from "@/utils/apiBase";

export default function LocationEnergyDetailsCard({
  latitude,
  longitude,
  city = "",
  state = "",
  country = "",
  areaSqft = 1200,
  entityType = "property",
}) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rooftopSharePct, setRooftopSharePct] = useState(100);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (latitude) params.set("latitude", String(latitude));
    if (longitude) params.set("longitude", String(longitude));
    if (city) params.set("city", String(city));
    if (state) params.set("state", String(state));
    if (country) params.set("country", String(country));
    if (areaSqft) params.set("area_sqft", String(areaSqft));
    params.set("entity_type", entityType);

    setLoading(true);
    fetch(`${getApiBaseUrl()}/v1/energy/location-insights?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json && !json.error && json.data) {
          setInsights(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [latitude, longitude, city, state, country, areaSqft, entityType]);

  if (loading && !insights) {
    return (
      <div className="bg-card text-card-foreground border border-border rounded-2xl shadow-card p-5 mb-6 animate-pulse">
        <div className="h-5 w-56 bg-muted rounded-xl mb-3" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="h-20 bg-muted/60 rounded-xl" />
          <div className="h-20 bg-muted/60 rounded-xl" />
          <div className="h-20 bg-muted/60 rounded-xl" />
          <div className="h-20 bg-muted/60 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!insights) return null;

  const { location, solar, building, utility, meta, atmosphere } = insights;
  const sym = utility?.currency_symbol || solar?.currency_symbol || "₹";
  const scale = rooftopSharePct / 100;
  const scaledKw = (Number(solar.recommended_kw || 0) * scale).toFixed(1);
  const scaledSavings = Math.round(Number(solar.estimated_annual_savings_inr || 0) * scale);
  const scaledCo2 = Math.round(Number(building.carbon_offset_kg_year || 0) * scale);
  const monthlyBefore = Number(utility?.estimated_monthly_bill_inr || 0);
  const monthlyAfter = utility
    ? Math.max(
        Number(utility.fixed_charge_monthly_inr || 0) + Number(utility.meter_wheeling_charge_monthly_inr || 0),
        Math.round(monthlyBefore - (monthlyBefore - Number(utility.estimated_monthly_bill_after_solar_inr || 0)) * scale)
      )
    : 0;
  const locationLabel = [location.city, location.state, location.country].filter(Boolean).join(", ") || "Site Coordinates";

  return (
    <div className="bg-card text-card-foreground border border-border rounded-2xl p-5 mb-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-2.5 text-start">
          <div className="w-10 h-10 rounded-xl bg-success-soft text-success flex items-center justify-center shrink-0">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold text-foreground leading-tight">
              Location Energy &amp; Solar Potential
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {locationLabel} • {location.climate_zone}
              {meta?.avg_temp_max_c != null ? ` • ${meta.avg_temp_min_c ?? ""}°–${meta.avg_temp_max_c}°C` : ""}
              {meta?.elevation_m != null ? ` • ${meta.elevation_m}m elev` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {meta?.data_source && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-info-soft text-info border border-info/20">
              {meta.data_source}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-success-soft text-success border border-success/20">
            <Leaf className="w-3.5 h-3.5" />
            Energy Score: {building.efficiency_score}/100
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-start">
        <div className="rounded-xl border border-warning/25 bg-warning-soft p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-warning uppercase">
            <Sun className="w-3.5 h-3.5" /> Solar Irradiance
          </div>
          <div className="text-lg font-extrabold text-foreground mt-1">
            {solar.irradiance_kwh_m2_day} <span className="text-xs font-medium text-muted-foreground">kWh/m²/day</span>
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">{solar.peak_sun_hours} hrs peak sun/day</div>
        </div>

        <div className="rounded-xl border border-info/25 bg-info-soft p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-info uppercase">
            <Zap className="w-3.5 h-3.5" /> Recommended Plant
          </div>
          <div className="text-lg font-extrabold text-foreground mt-1">
            {scaledKw} kW
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">{solar.subsidy_scheme}</div>
        </div>

        <div className="rounded-xl border border-success/25 bg-success-soft p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-success uppercase">
            <Leaf className="w-3.5 h-3.5" /> Est. Annual Savings
          </div>
          <div className="text-lg font-extrabold text-success mt-1">
            {sym}{scaledSavings.toLocaleString("en-IN")}<span className="text-xs font-medium">/yr</span>
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            {solar.govt_subsidy_inr > 0 ? `Up to ${sym}${Number(solar.govt_subsidy_inr).toLocaleString("en-IN")} subsidy` : "Net-metering ROI"}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-muted/50 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-success uppercase">
            <Leaf className="w-3.5 h-3.5" /> Carbon Offset
          </div>
          <div className="text-lg font-extrabold text-foreground mt-1">
            {scaledCo2.toLocaleString("en-IN")} <span className="text-xs font-medium text-muted-foreground">kg/yr</span>
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Clean grid contribution</div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-muted text-foreground font-medium">
            <ThermometerSun className="w-3.5 h-3.5 text-warning" />
            Cooling: {building.cooling_demand}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-muted text-foreground font-medium">
            <BatteryCharging className="w-3.5 h-3.5 text-success" />
            {building.ev_readiness}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-muted text-foreground font-medium">
            <Droplets className="w-3.5 h-3.5 text-info" />
            Rainwater: {building.rainwater_potential}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-muted-foreground">Rooftop Solar: {rooftopSharePct}%</span>
          <input
            type="range"
            min="25"
            max="100"
            step="25"
            value={rooftopSharePct}
            onChange={(e) => setRooftopSharePct(Number(e.target.value))}
            className="w-24 accent-primary cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Rooftop solar utilization percentage"
          />
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-2.5 text-start">
        <strong className="text-foreground">Passive Design Tip:</strong> {building.orientation_tip} ({building.hvac_recommendation})
      </p>

      {utility && (
        <div className="mt-4 pt-4 border-t border-border text-start">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-bold text-foreground">
                Power Utility &amp; Tariff Charges
              </span>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
              {utility.power_company}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
            <div className="rounded-xl bg-muted/50 border border-border p-2.5">
              <div className="text-[11px] text-muted-foreground">Base Unit Charge</div>
              <div className="font-bold text-foreground mt-0.5">{sym}{utility.unit_rate_per_kwh}/kWh</div>
            </div>
            <div className="rounded-xl bg-muted/50 border border-border p-2.5">
              <div className="text-[11px] text-muted-foreground">FPPPA / Fuel Charge</div>
              <div className="font-bold text-foreground mt-0.5">+{sym}{utility.fpppa_fuel_surcharge_per_kwh}/kWh</div>
            </div>
            <div className="rounded-xl bg-muted/50 border border-border p-2.5">
              <div className="text-[11px] text-muted-foreground">Fixed Demand Charge</div>
              <div className="font-bold text-foreground mt-0.5">{sym}{Number(utility.fixed_charge_monthly_inr).toLocaleString("en-IN")}/mo</div>
            </div>
            <div className="rounded-xl bg-muted/50 border border-border p-2.5">
              <div className="text-[11px] text-muted-foreground">Electricity Duty</div>
              <div className="font-bold text-foreground mt-0.5">{utility.electricity_duty_pct}%</div>
            </div>
            <div className="rounded-xl bg-muted/50 border border-border p-2.5">
              <div className="text-[11px] text-muted-foreground">Meter &amp; Wheeling</div>
              <div className="font-bold text-foreground mt-0.5">{sym}{Number(utility.meter_wheeling_charge_monthly_inr).toLocaleString("en-IN")}/mo</div>
            </div>
            <div className="rounded-xl bg-muted/50 border border-border p-2.5">
              <div className="text-[11px] text-muted-foreground">DG Backup Rate</div>
              <div className="font-bold text-foreground mt-0.5">{sym}{utility.dg_backup_rate_per_kwh}/kWh</div>
            </div>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-muted/50 border border-border px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
              <Receipt className="w-4 h-4 text-muted-foreground shrink-0" />
              <span>
                <strong className="text-foreground">{utility.connection_phase}</strong> ({utility.sanctioned_load_kw} kW load) • Est. {Number(utility.estimated_monthly_units_kwh).toLocaleString("en-IN")} units/mo
              </span>
              {Array.isArray(utility.tariff_slabs) && utility.tariff_slabs.length > 0 && (
                <span className="text-[11px] text-muted-foreground">
                  ({utility.tariff_slabs.join(" | ")})
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0 font-bold">
              <span className="text-muted-foreground line-through">{sym}{monthlyBefore.toLocaleString("en-IN")}/mo</span>
              <span className="text-success bg-success-soft border border-success/20 px-2 py-0.5 rounded-full">
                With Solar: {sym}{monthlyAfter.toLocaleString("en-IN")}/mo
              </span>
            </div>
          </div>
        </div>
      )}

      {atmosphere && (
        <div className="mt-4 pt-4 border-t border-border text-start">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Live &amp; 1-Year Historical Atmosphere
            </span>
            {atmosphere.air_quality?.us_aqi != null && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-success-soft text-success border border-success/20">
                US AQI: {atmosphere.air_quality.us_aqi} ({atmosphere.air_quality.category})
                {atmosphere.air_quality.pm2_5 != null ? ` • PM2.5: ${atmosphere.air_quality.pm2_5} µg/m³` : ""}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
            {atmosphere.live?.temperature_c != null && (
              <div className="rounded-xl bg-info-soft border border-info/20 p-2.5">
                <div className="text-[11px] text-muted-foreground">Live Temp / Humidity</div>
                <div className="font-bold text-foreground mt-0.5">
                  {atmosphere.live.temperature_c}°C • {atmosphere.live.humidity_pct ?? "—"}% RH
                </div>
              </div>
            )}
            {atmosphere.live?.wind_speed_kmh != null && (
              <div className="rounded-xl bg-info-soft border border-info/20 p-2.5">
                <div className="text-[11px] text-muted-foreground">Wind / UV Peak</div>
                <div className="font-bold text-foreground mt-0.5">
                  {atmosphere.live.wind_speed_kmh} km/h • UV {atmosphere.live.uv_index_max ?? "—"}
                </div>
              </div>
            )}
            {atmosphere.historical_1yr?.annual_mean_temp_c != null && (
              <div className="rounded-xl bg-warning-soft border border-warning/20 p-2.5">
                <div className="text-[11px] text-muted-foreground">1-Yr Temp Range</div>
                <div className="font-bold text-foreground mt-0.5">
                  Avg {atmosphere.historical_1yr.annual_mean_temp_c}°C ({atmosphere.historical_1yr.annual_min_temp_c}°–{atmosphere.historical_1yr.annual_max_temp_c}°C)
                </div>
              </div>
            )}
            {atmosphere.historical_1yr?.annual_rainfall_mm != null && (
              <div className="rounded-xl bg-primary/10 border border-primary/20 p-2.5">
                <div className="text-[11px] text-muted-foreground">1-Yr Annual Rainfall</div>
                <div className="font-bold text-foreground mt-0.5">
                  {Number(atmosphere.historical_1yr.annual_rainfall_mm).toLocaleString("en-IN")} mm/yr
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
