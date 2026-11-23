'use client';

import React, { useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function GeoMediaAndArScannerPanel() {
  // Geo-Verified Anti-Fake Media State
  const [propertyId, setPropertyId] = useState('1');
  const [mediaUrl, setMediaUrl] = useState('https://cdn.example.com/site-capture.jpg');
  const [capturedLat, setCapturedLat] = useState('23.02255');
  const [capturedLng, setCapturedLng] = useState('72.57142');
  const [propertyLat, setPropertyLat] = useState('23.02250');
  const [propertyLng, setPropertyLng] = useState('72.57140');
  const [mediaResult, setMediaResult] = useState(null);
  const [loadingGeo, setLoadingGeo] = useState(false);

  // AR/LiDAR Room Scan State
  const [roomName, setRoomName] = useState('Living Lounge');
  const [widthFt, setWidthFt] = useState('14');
  const [lengthFt, setLengthFt] = useState('18');
  const [scanResult, setScanResult] = useState(null);
  const [loadingScan, setLoadingScan] = useState(false);

  const handleVerifyGeo = async (e) => {
    e.preventDefault();
    setLoadingGeo(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/trust/geo-media/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: Number(propertyId),
          media_url: mediaUrl,
          captured_lat: Number(capturedLat),
          captured_lng: Number(capturedLng),
          property_lat: Number(propertyLat),
          property_lng: Number(propertyLng),
          compass_heading: 90,
        }),
      });
      const json = await res.json();
      if (!json.error && json.media) {
        setMediaResult(json.media);
      }
    } finally {
      setLoadingGeo(false);
    }
  };

  const handleCreateArScan = async (e) => {
    e.preventDefault();
    setLoadingScan(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/spatial/ar-floorplans`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: Number(propertyId),
          scanner_source: 'ARKIT_ROOMPLAN',
          rooms: [
            { name: roomName, width_ft: Number(widthFt), length_ft: Number(lengthFt), height_ft: 10, facing: 'EAST' },
            { name: 'Master Suite', width_ft: 12, length_ft: 14, height_ft: 10, facing: 'SOUTH_WEST' },
          ],
        }),
      });
      const json = await res.json();
      if (!json.error && json.scan) {
        setScanResult(json.scan);
      }
    } finally {
      setLoadingScan(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: GPS-Geofenced Media Capture */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
            GPS-Geofenced Anti-Fake Verification
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 mt-1">Verify On-Site Capture &amp; HMAC Signature</h3>
        </div>

        <form onSubmit={handleVerifyGeo} className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700">Property ID</label>
            <input type="number" value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Media URL</label>
            <input type="text" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Captured Lat</label>
            <input type="text" value={capturedLat} onChange={(e) => setCapturedLat(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Captured Lng</label>
            <input type="text" value={capturedLng} onChange={(e) => setCapturedLng(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Property Lat</label>
            <input type="text" value={propertyLat} onChange={(e) => setPropertyLat(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Property Lng</label>
            <input type="text" value={propertyLng} onChange={(e) => setPropertyLng(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div className="col-span-2">
            <button type="submit" disabled={loadingGeo} className="px-5 py-2.5 bg-emerald-600 text-white font-bold rounded-xl shadow hover:bg-emerald-700">
              {loadingGeo ? 'Verifying Geofence...' : 'Verify Site Photo Authenticity'}
            </button>
          </div>
        </form>

        {mediaResult && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div className="flex justify-between font-bold">
              <span>Status: {mediaResult.verification_status}</span>
              <span>{mediaResult.distance_meters}m from site</span>
            </div>
            <div className="font-mono text-[10px] text-slate-500 break-all">
              HMAC: {mediaResult.verification_signature}
            </div>
          </div>
        )}
      </div>

      {/* Right: AR / LiDAR 3D Floorplan Scanner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
            AR / LiDAR 3D Floorplan Engine
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 mt-1">Generate SVG Blueprint &amp; 3D Mesh Scene</h3>
        </div>

        <form onSubmit={handleCreateArScan} className="grid grid-cols-3 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700">Primary Room</label>
            <input type="text" value={roomName} onChange={(e) => setRoomName(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Width (ft)</label>
            <input type="number" value={widthFt} onChange={(e) => setWidthFt(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div>
            <label className="font-bold text-slate-700">Length (ft)</label>
            <input type="number" value={lengthFt} onChange={(e) => setLengthFt(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl" />
          </div>
          <div className="col-span-3">
            <button type="submit" disabled={loadingScan} className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow hover:bg-indigo-700">
              {loadingScan ? 'Generating Blueprint...' : 'Build 3D & SVG Blueprint'}
            </button>
          </div>
        </form>

        {scanResult && (
          <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs space-y-1 text-indigo-950">
            <div className="font-bold">Scan {scanResult.scan_code} • {scanResult.total_carpet_sqft} sq.ft ({scanResult.total_carpet_sqm} sq.m)</div>
            <div>3D Meshes: {scanResult.threejs_scene_json?.meshes?.length || 0} rooms ready for WebGL</div>
            <div className="font-mono text-[11px]">{scanResult.svg_blueprint_url}</div>
          </div>
        )}
      </div>
    </div>
  );
}
