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
      <div className="cardBg newBorder rounded-2xl p-5 mb-6 animate-pulse">
        <div className="h-5 w-56 bg-slate-200 rounded mb-3" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="h-20 bg-slate-100 rounded-xl" />
          <div className="h-20 bg-slate-100 rounded-xl" />
          <div className="h-20 bg-slate-100 rounded-xl" />
          <div className="h-20 bg-slate-100 rounded-xl" />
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
    <div className="cardBg newBorder rounded-2xl p-5 mb-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold blackTextColor leading-tight">
              Location Energy &amp; Solar Potential
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {locationLabel} • {location.climate_zone}
              {meta?.avg_temp_max_c != null ? ` • ${meta.avg_temp_min_c ?? ""}°–${meta.avg_temp_max_c}°C` : ""}
              {meta?.elevation_m != null ? ` • ${meta.elevation_m}m elev` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {meta?.data_source && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
              {meta.data_source}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Leaf className="w-3.5 h-3.5" />
            Energy Score: {building.efficiency_score}/100
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 uppercase">
            <Sun className="w-3.5 h-3.5" /> Solar Irradiance
          </div>
          <div className="text-lg font-extrabold text-slate-900 mt-1">
            {solar.irradiance_kwh_m2_day} <span className="text-xs font-medium text-slate-500">kWh/m²/day</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{solar.peak_sun_hours} hrs peak sun/day</div>
        </div>

        <div className="rounded-xl border border-sky-200/70 bg-sky-50/50 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-800 uppercase">
            <Zap className="w-3.5 h-3.5" /> Recommended Plant
          </div>
          <div className="text-lg font-extrabold text-slate-900 mt-1">
            {scaledKw} kW
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{solar.subsidy_scheme}</div>
        </div>

        <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 uppercase">
            <Leaf className="w-3.5 h-3.5" /> Est. Annual Savings
          </div>
          <div className="text-lg font-extrabold text-emerald-700 mt-1">
            {sym}{scaledSavings.toLocaleString("en-IN")}<span className="text-xs font-medium">/yr</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {solar.govt_subsidy_inr > 0 ? `Up to ${sym}${Number(solar.govt_subsidy_inr).toLocaleString("en-IN")} subsidy` : "Net-metering ROI"}
          </div>
        </div>

        <div className="rounded-xl border border-teal-200/70 bg-teal-50/50 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-800 uppercase">
            <Leaf className="w-3.5 h-3.5" /> Carbon Offset
          </div>
          <div className="text-lg font-extrabold text-slate-900 mt-1">
            {scaledCo2.toLocaleString("en-IN")} <span className="text-xs font-medium text-slate-500">kg/yr</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Clean grid contribution</div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
            <ThermometerSun className="w-3.5 h-3.5 text-orange-500" />
            Cooling: {building.cooling_demand}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
            <BatteryCharging className="w-3.5 h-3.5 text-emerald-600" />
            {building.ev_readiness}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
            <Droplets className="w-3.5 h-3.5 text-sky-600" />
            Rainwater: {building.rainwater_potential}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-slate-600">Rooftop Solar: {rooftopSharePct}%</span>
          <input
            type="range"
            min="25"
            max="100"
            step="25"
            value={rooftopSharePct}
            onChange={(e) => setRooftopSharePct(Number(e.target.value))}
            className="w-24 accent-emerald-600 cursor-pointer"
            aria-label="Rooftop solar utilization percentage"
          />
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-2.5">
        <strong>Passive Design Tip:</strong> {building.orientation_tip} ({building.hvac_recommendation})
      </p>

      {utility && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-bold text-slate-900">
                Power Utility &amp; Tariff Charges
              </span>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              {utility.power_company}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
              <div className="text-[11px] text-slate-500">Base Unit Charge</div>
              <div className="font-bold text-slate-900 mt-0.5">{sym}{utility.unit_rate_per_kwh}/kWh</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
              <div className="text-[11px] text-slate-500">FPPPA / Fuel Charge</div>
              <div className="font-bold text-slate-900 mt-0.5">+{sym}{utility.fpppa_fuel_surcharge_per_kwh}/kWh</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
              <div className="text-[11px] text-slate-500">Fixed Demand Charge</div>
              <div className="font-bold text-slate-900 mt-0.5">{sym}{Number(utility.fixed_charge_monthly_inr).toLocaleString("en-IN")}/mo</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
              <div className="text-[11px] text-slate-500">Electricity Duty</div>
              <div className="font-bold text-slate-900 mt-0.5">{utility.electricity_duty_pct}%</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
              <div className="text-[11px] text-slate-500">Meter &amp; Wheeling</div>
              <div className="font-bold text-slate-900 mt-0.5">{sym}{Number(utility.meter_wheeling_charge_monthly_inr).toLocaleString("en-IN")}/mo</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
              <div className="text-[11px] text-slate-500">DG Backup Rate</div>
              <div className="font-bold text-slate-900 mt-0.5">{sym}{utility.dg_backup_rate_per_kwh}/kWh</div>
            </div>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-slate-600">
              <Receipt className="w-4 h-4 text-slate-500 shrink-0" />
              <span>
                <strong>{utility.connection_phase}</strong> ({utility.sanctioned_load_kw} kW load) • Est. {Number(utility.estimated_monthly_units_kwh).toLocaleString("en-IN")} units/mo
              </span>
              {Array.isArray(utility.tariff_slabs) && utility.tariff_slabs.length > 0 && (
                <span className="text-[11px] text-slate-500">
                  ({utility.tariff_slabs.join(" | ")})
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0 font-bold">
              <span className="text-slate-500 line-through">{sym}{monthlyBefore.toLocaleString("en-IN")}/mo</span>
              <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                With Solar: {sym}{monthlyAfter.toLocaleString("en-IN")}/mo
              </span>
            </div>
          </div>
        </div>
      )}

      {atmosphere && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Live &amp; 1-Year Historical Atmosphere
            </span>
            {atmosphere.air_quality?.us_aqi != null && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                US AQI: {atmosphere.air_quality.us_aqi} ({atmosphere.air_quality.category})
                {atmosphere.air_quality.pm2_5 != null ? ` • PM2.5: ${atmosphere.air_quality.pm2_5} µg/m³` : ""}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
            {atmosphere.live?.temperature_c != null && (
              <div className="rounded-xl bg-sky-50/60 border border-sky-200/70 p-2.5">
                <div className="text-[11px] text-slate-500">Live Temp / Humidity</div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {atmosphere.live.temperature_c}°C • {atmosphere.live.humidity_pct ?? "—"}% RH
                </div>
              </div>
            )}
            {atmosphere.live?.wind_speed_kmh != null && (
              <div className="rounded-xl bg-sky-50/60 border border-sky-200/70 p-2.5">
                <div className="text-[11px] text-slate-500">Wind / UV Peak</div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {atmosphere.live.wind_speed_kmh} km/h • UV {atmosphere.live.uv_index_max ?? "—"}
                </div>
              </div>
            )}
            {atmosphere.historical_1yr?.annual_mean_temp_c != null && (
              <div className="rounded-xl bg-amber-50/60 border border-amber-200/70 p-2.5">
                <div className="text-[11px] text-slate-500">1-Yr Temp Range</div>
                <div className="font-bold text-slate-900 mt-0.5">
                  Avg {atmosphere.historical_1yr.annual_mean_temp_c}°C ({atmosphere.historical_1yr.annual_min_temp_c}°–{atmosphere.historical_1yr.annual_max_temp_c}°C)
                </div>
              </div>
            )}
            {atmosphere.historical_1yr?.annual_rainfall_mm != null && (
              <div className="rounded-xl bg-indigo-50/60 border border-indigo-200/70 p-2.5">
                <div className="text-[11px] text-slate-500">1-Yr Annual Rainfall</div>
                <div className="font-bold text-slate-900 mt-0.5">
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
