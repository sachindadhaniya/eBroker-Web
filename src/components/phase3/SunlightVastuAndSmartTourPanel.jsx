'use client';

import React, { useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function SunlightVastuAndSmartTourPanel({
  propertyId = null,
  propertyLat = null,
  propertyLng = null,
} = {}) {
  const [floorNumber, setFloorNumber] = useState('');
  const [facingDeg, setFacingDeg] = useState('90');
  const [month, setMonth] = useState('6');
  const [simResult, setSimResult] = useState(null);
  const [loadingSim, setLoadingSim] = useState(false);

  const [buyerName, setBuyerName] = useState('');
  const [kycVerified, setKycVerified] = useState(true);
  const [passData, setPassData] = useState(null);
  const [pinInput, setPinInput] = useState('');
  const [unlockRes, setUnlockRes] = useState(null);
  const [loadingTour, setLoadingTour] = useState(false);

  const handleSimulate = async (e) => {
    e.preventDefault();
    setLoadingSim(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/spatial/sunlight-vastu-simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          floor_number: Number(floorNumber),
          facing_azimuth_deg: Number(facingDeg),
          month: Number(month),
          ...(propertyLat != null && propertyLng != null
            ? { latitude: Number(propertyLat), longitude: Number(propertyLng) }
            : {}),
          obstacle_height_m: 15,
        }),
      });
      const json = await res.json();
      if (!json.error && json.simulation) {
        setSimResult(json.simulation);
      }
    } finally {
      setLoadingSim(false);
    }
  };

  const handleIssuePass = async (e) => {
    e.preventDefault();
    setLoadingTour(true);
    setUnlockRes(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/smart-tours/passes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(propertyId ? { property_id: propertyId } : {}),
          buyer_name: buyerName,
          kyc_verified: kycVerified,
          ...(propertyLat != null && propertyLng != null
            ? { property_lat: Number(propertyLat), property_lng: Number(propertyLng) }
            : {}),
        }),
      });
      const json = await res.json();
      if (!json.error && json.pass) {
        setPassData(json.pass);
        setPinInput(json.pass.ephemeral_pin || '');
      }
    } finally {
      setLoadingTour(false);
    }
  };

  const handleUnlock = async () => {
    if (!passData?.pass_code) return;
    setLoadingTour(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/smart-tours/${passData.pass_code}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin: pinInput,
          ...(propertyLat != null && propertyLng != null
            ? { lat: Number(propertyLat), lng: Number(propertyLng) }
            : {}),
        }),
      });
      const json = await res.json();
      setUnlockRes(json.unlock || json);
    } finally {
      setLoadingTour(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-start">
      <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-warning bg-warning-soft px-2.5 py-1 rounded-full border border-warning/20">
            Exact-Floor Sunlight &amp; Vastu Simulator
          </span>
          <h3 className="text-lg font-extrabold text-foreground mt-1.5">Solar Path, View Clearance &amp; Vastu Score</h3>
        </div>

        <form onSubmit={handleSimulate} className="grid grid-cols-3 gap-3 text-xs">
          <div>
            <label className="font-bold text-foreground">Floor Number</label>
            <input type="number" value={floorNumber} onChange={(e) => setFloorNumber(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Facing Azimuth (°)</label>
            <input type="number" value={facingDeg} onChange={(e) => setFacingDeg(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Month (1-12)</label>
            <input type="number" value={month} onChange={(e) => setMonth(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div className="col-span-3">
            <button type="submit" disabled={loadingSim} className="px-5 py-2.5 bg-warning text-warning-foreground font-bold rounded-xl shadow-soft-xs hover:bg-warning/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
              {loadingSim ? 'Calculating Solar Path...' : 'Simulate Sunlight & Vastu'}
            </button>
          </div>
        </form>

        {simResult && (
          <div className="p-4 rounded-xl bg-warning-soft border border-warning/25 text-xs space-y-2 text-foreground">
            <div className="flex flex-wrap justify-between font-bold text-warning">
              <span>{simResult.facing_direction} • Vastu {simResult.vastu_score}/100</span>
              <span>{simResult.direct_sunlight_hours}h Sunlight • {simResult.view_clearance_pct}% Clearance</span>
            </div>
            <div className="flex items-end gap-1 h-12 pt-1">
              {(simResult.hourly_solar_profile || []).map((h, i) => (
                <div
                  key={i}
                  title={`${h.hour}: ${h.solar_altitude_deg}°`}
                  style={{ height: `${Math.max(12, Math.min(100, h.solar_altitude_deg))}%` }}
                  className={`flex-1 rounded-t ${h.direct_sunlight ? 'bg-warning' : 'bg-muted'}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
            KYC Smart-Lock Self-Tour Access
          </span>
          <h3 className="text-lg font-extrabold text-foreground mt-1.5">Provision Ephemeral Door PIN &amp; Geofence Unlock</h3>
        </div>

        <form onSubmit={handleIssuePass} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-foreground">Verified Buyer Name</label>
              <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <label className="flex items-center gap-2 pt-5 font-bold text-foreground cursor-pointer">
              <input type="checkbox" checked={kycVerified} onChange={(e) => setKycVerified(e.target.checked)} className="accent-primary rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              Government KYC Verified
            </label>
          </div>
          <button type="submit" disabled={loadingTour} className="px-5 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-soft-xs hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
            {loadingTour ? 'Provisioning...' : 'Issue Smart-Lock Tour PIN'}
          </button>
        </form>

        {passData && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 text-xs space-y-2 text-foreground">
            <div className="font-bold text-primary">Pass {passData.pass_code} • PIN: <span className="font-mono text-sm">{passData.ephemeral_pin}</span></div>
            <div className="flex items-center gap-2">
              <input type="text" value={pinInput} onChange={(e) => setPinInput(e.target.value)} className="px-2.5 py-1.5 bg-background text-foreground border border-input rounded-xl w-32 font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" onClick={handleUnlock} className="px-3.5 py-1.5 bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 font-bold rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Test Geofenced Unlock
              </button>
            </div>
            {unlockRes && (
              <div className="font-bold">
                Result: {unlockRes.granted ? `Door Unlocked (${unlockRes.distance_meters}m)` : `Denied (${unlockRes.reason})`}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
