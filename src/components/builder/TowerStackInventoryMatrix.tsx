"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Building2, Layers, CheckCircle2, Clock, Bookmark, 
  Lock, XCircle, Download, ShieldCheck, DollarSign, 
  ChevronRight, ArrowRight, RefreshCw, AlertCircle, FileText, X
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getApiBaseUrl } from '@/utils/apiBase';

export const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string; badge: string }> = {
  AVAILABLE: {
    label: 'Available',
    bg: 'bg-emerald-500 hover:bg-emerald-600',
    text: 'text-white',
    border: 'border-emerald-600',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  HOLD: {
    label: '60m Hold',
    bg: 'bg-amber-500 hover:bg-amber-600',
    text: 'text-white',
    border: 'border-amber-600',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  RESERVED: {
    label: 'Reserved',
    bg: 'bg-blue-500 hover:bg-blue-600',
    text: 'text-white',
    border: 'border-blue-600',
    badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
  BOOKED: {
    label: 'Booked',
    bg: 'bg-purple-600 hover:bg-purple-700',
    text: 'text-white',
    border: 'border-purple-700',
    badge: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
  },
  SOLD: {
    label: 'Sold',
    bg: 'bg-rose-500',
    text: 'text-white',
    border: 'border-rose-600',
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
  BLOCKED: {
    label: 'Blocked',
    bg: 'bg-slate-400 dark:bg-slate-600',
    text: 'text-white',
    border: 'border-slate-500',
    badge: 'bg-muted text-muted-foreground border-border',
  },
};

interface TowerStackInventoryMatrixProps {
  projectId: number;
  userRole?: string;
  isStaff?: boolean;
}

export default function TowerStackInventoryMatrix({
  projectId = 1,
  userRole = 'BUYER',
  isStaff = false,
}: TowerStackInventoryMatrixProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedTowerIndex, setSelectedTowerIndex] = useState<number>(0);
  const [activeUnit, setActiveUnit] = useState<any>(null);
  const [buyerGender, setBuyerGender] = useState<'MALE' | 'FEMALE'>('MALE');
  const [transitioning, setTransitioning] = useState<boolean>(false);
  const [liveSync, setLiveSync] = useState<boolean>(true);
  const [lastSyncPulse, setLastSyncPulse] = useState<string | null>(null);
  const [facingFilter, setFacingFilter] = useState<string>('ALL');
  const [bhkFilter, setBhkFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'3D' | '2D'>('3D');
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);
  const [tilt3D, setTilt3D] = useState<{ x: number; y: number }>({ x: 45, y: -25 });
  const [tierFilter, setTierFilter] = useState<'ALL' | 'PENTHOUSE' | 'HIGH' | 'MID' | 'PODIUM'>('ALL');
  const lastEventIdRef = useRef<number>(0);

  // Fetch Stack Matrix from API
  const fetchMatrix = async (noCache = false) => {
    setLoading(true);
    try {
      const url = `${getApiBaseUrl()}/v1/projects/${projectId}/stack-matrix${noCache ? '?nocache=1' : ''}`;
      const res = await axios.get(url);
      if (!res.data.error) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load stack matrix:', err);
      toast.error('Unable to load tower stack matrix.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatrix();
  }, [projectId]);

  useEffect(() => {
    if (!liveSync) return;
    let isMounted = true;
    const pollDeltas = async () => {
      try {
        const res = await axios.get(
          `${getApiBaseUrl()}/v1/realtime/projects/${projectId}/inventory-delta?since_id=${lastEventIdRef.current}`
        );
        if (!isMounted || res.data?.error) return;
        const events = Array.isArray(res.data?.events) ? res.data.events : [];
        if (events.length > 0) {
          lastEventIdRef.current = Number(res.data.latest_event_id || events[events.length - 1].id || lastEventIdRef.current);
          setData((prev: any) => {
            if (!prev?.towers) return prev;
            const patchMap = new Map<number, any>();
            events.forEach((evt: any) => {
              const p = evt?.payload;
              if (p?.unit_id) {
                patchMap.set(Number(p.unit_id), p);
              }
            });
            if (patchMap.size === 0) return prev;

            let available = 0;
            let hold = 0;
            let reserved = 0;
            let booked = 0;
            let sold = 0;
            let total = 0;

            const nextTowers = prev.towers.map((tower: any) => ({
              ...tower,
              floors: (tower.floors || []).map((floor: any) => ({
                ...floor,
                units: (floor.units || []).map((u: any) => {
                  const patch = patchMap.get(Number(u.id));
                  const updated = patch
                    ? {
                        ...u,
                        status: patch.to_status || u.status,
                        hold_expires_at: patch.hold_expires_at ?? u.hold_expires_at,
                        held_by_customer_id: patch.held_by_customer_id ?? u.held_by_customer_id,
                      }
                    : u;
                  total += 1;
                  if (updated.status === 'AVAILABLE') available += 1;
                  else if (updated.status === 'HOLD' || updated.status === 'ON_HOLD') hold += 1;
                  else if (updated.status === 'RESERVED') reserved += 1;
                  else if (updated.status === 'BOOKED') booked += 1;
                  else if (updated.status === 'SOLD') sold += 1;
                  return updated;
                }),
              })),
            }));

            return {
              ...prev,
              towers: nextTowers,
              summary: prev.summary
                ? {
                    ...prev.summary,
                    total_units: total || prev.summary.total_units,
                    available,
                    hold,
                    reserved,
                    booked,
                    sold,
                    occupancy_pct: total > 0 ? Math.round(((booked + sold) / total) * 100) : prev.summary.occupancy_pct,
                  }
                : prev.summary,
            };
          });
          setLastSyncPulse(new Date().toLocaleTimeString());
        }
      } catch (err) {
        // Keep silent between polls to avoid spamming toast on background poll
      }
    };

    const timer = setInterval(pollDeltas, 6000);
    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, [projectId, liveSync]);

  const activeTower = useMemo(() => {
    return data?.towers?.[selectedTowerIndex] || null;
  }, [data, selectedTowerIndex]);

  // Handle Unit Status Transition
  const handleTransition = async (targetStatus: string, reason = '') => {
    if (!activeUnit) return;
    setTransitioning(true);
    try {
      const res = await axios.post(`${getApiBaseUrl()}/v1/units/${activeUnit.id}/transition-status`, {
        target_status: targetStatus,
        reason: reason || `Updated to ${targetStatus} via Visual Stack Matrix`,
        hold_duration_minutes: 60,
      });

      if (!res.data.error) {
        toast.success(`Unit ${activeUnit.unit_number} transitioned to ${targetStatus}!`);
        // Refresh matrix and update active unit
        await fetchMatrix(true);
        setActiveUnit((prev: any) => ({
          ...prev,
          status: targetStatus,
        }));
      } else {
        toast.error(res.data.message || 'Status transition failed.');
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Status transition rejected.');
    } finally {
      setTransitioning(false);
    }
  };

  const costSheet = activeUnit?.cost_sheet;

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-soft-lg overflow-hidden">
      {/* Header Summary & Legend */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950/80 px-3 py-1 rounded-full border border-indigo-700/50">
                Granular Inventory Engine • Domain D08
              </span>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800/40 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Concurrency Safe
              </span>
            </div>
            <h2 className="text-2xl font-black mt-2 tracking-tight">
              {data?.project_title ? `${data.project_title} • Interactive Tower Stack Matrix` : 'Visual Tower Stack Inventory Matrix'}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Real-time floor-by-floor unit inventory with all-inclusive Indian price calculator and instant hold management
              {lastSyncPulse ? ` • Last live delta: ${lastSyncPulse}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            {/* View Mode Switcher: 3D Isometric View vs 2D Stack Matrix */}
            <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode('3D')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  viewMode === '3D'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40 ring-1 ring-indigo-400'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>🏢 3D Isometric</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('2D')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  viewMode === '2D'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40 ring-1 ring-indigo-400'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>▦ 2D Matrix</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setLiveSync((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border transition-all ${
                liveSync
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${liveSync ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              {liveSync ? 'LIVE' : 'PAUSED'}
            </button>
            <button
              type="button"
              onClick={() => fetchMatrix(true)}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl border border-slate-700 text-slate-200 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Live Refresh
            </button>
          </div>
        </div>

        {/* Inventory Summary Cards */}
        {data?.summary && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-4 border-t border-slate-800/80 text-center">
            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-[11px] text-slate-400 uppercase font-semibold block">Total Units</span>
              <span className="text-lg font-black text-white">{data.summary.total_units}</span>
            </div>
            <div className="bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-800/40">
              <span className="text-[11px] text-emerald-300 uppercase font-semibold block">Available</span>
              <span className="text-lg font-black text-emerald-400">{data.summary.available}</span>
            </div>
            <div className="bg-amber-950/40 p-2.5 rounded-xl border border-amber-800/40">
              <span className="text-[11px] text-amber-300 uppercase font-semibold block">60m Hold</span>
              <span className="text-lg font-black text-amber-400">{data.summary.hold}</span>
            </div>
            <div className="bg-blue-950/40 p-2.5 rounded-xl border border-blue-800/40">
              <span className="text-[11px] text-blue-300 uppercase font-semibold block">Reserved</span>
              <span className="text-lg font-black text-blue-400">{data.summary.reserved}</span>
            </div>
            <div className="bg-purple-950/40 p-2.5 rounded-xl border border-purple-800/40">
              <span className="text-[11px] text-purple-300 uppercase font-semibold block">Booked</span>
              <span className="text-lg font-black text-purple-400">{data.summary.booked}</span>
            </div>
            <div className="bg-rose-950/40 p-2.5 rounded-xl border border-rose-800/40">
              <span className="text-[11px] text-rose-300 uppercase font-semibold block">Sold</span>
              <span className="text-lg font-black text-rose-400">{data.summary.sold}</span>
            </div>
            <div className="bg-slate-800/40 p-2.5 rounded-xl border border-slate-700/50">
              <span className="text-[11px] text-slate-400 uppercase font-semibold block">Occupancy</span>
              <span className="text-lg font-black text-indigo-300">{data.summary.occupancy_pct}%</span>
            </div>
          </div>
        )}

        {/* Tower Tabs */}
        {data?.towers && data.towers.length > 0 && (
          <div className="flex gap-2 mt-6 overflow-x-auto pb-1">
            {data.towers.map((tower: any, idx: number) => (
              <button
                key={tower.id}
                type="button"
                onClick={() => setSelectedTowerIndex(idx)}
                className={`px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all flex items-center gap-2 ${
                  selectedTowerIndex === idx
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400'
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>{tower.name} ({tower.tower_code || `Tower ${idx + 1}`})</span>
                <span className="text-[10px] bg-slate-900/60 px-2 py-0.5 rounded-full font-mono">
                  {tower.total_units} units
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Stack Matrix Grid */}
      <div className="p-6 sm:p-8">
        {loading && !data ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-muted-foreground">Loading Tower Stack Grid & Cost Sheets...</p>
          </div>
        ) : activeTower ? (
          <div className="space-y-3">
            {/* Filter Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 bg-muted/50 border border-border rounded-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground uppercase tracking-wider text-[10px] font-bold">Filters:</span>
                
                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-xs font-semibold bg-background border border-input rounded-xl px-2.5 py-1.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="AVAILABLE">Available Only</option>
                  <option value="HOLD">On Hold</option>
                  <option value="RESERVED">Reserved</option>
                  <option value="BOOKED">Booked</option>
                  <option value="SOLD">Sold</option>
                  <option value="BLOCKED">Blocked</option>
                </select>

                {/* BHK Filter */}
                <select
                  value={bhkFilter}
                  onChange={(e) => setBhkFilter(e.target.value)}
                  className="text-xs font-semibold bg-background border border-input rounded-xl px-2.5 py-1.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="ALL">All BHK Configurations</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>

                {/* Vastu / Facing Filter */}
                <select
                  value={facingFilter}
                  onChange={(e) => setFacingFilter(e.target.value)}
                  className="text-xs font-semibold bg-background border border-input rounded-xl px-2.5 py-1.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="ALL">All Facings / Vastu</option>
                  <option value="North">North (Vastu Favorable)</option>
                  <option value="East">East (Sun Facing)</option>
                  <option value="North-East">North-East (Ishan Corner)</option>
                  <option value="West">West</option>
                  <option value="South">South</option>
                </select>
              </div>

              {/* Reset Filters */}
              {(statusFilter !== 'ALL' || bhkFilter !== 'ALL' || facingFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('ALL');
                    setBhkFilter('ALL');
                    setFacingFilter('ALL');
                  }}
                  className="text-xs font-bold text-primary hover:text-primary/80 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Legend Bar */}
            <div className="flex flex-wrap items-center gap-4 py-2 px-4 bg-muted/50 border border-border rounded-xl text-xs font-semibold text-foreground">
              <span className="text-muted-foreground uppercase tracking-wider text-[10px]">Legend:</span>
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <span className={`w-3 h-3 rounded ${cfg.bg}`} />
                  <span>{cfg.label}</span>
                </div>
              ))}
            </div>

            {/* View Mode Switching: 3D Isometric View vs 2D Stack Matrix */}
            {viewMode === '3D' ? (
              <div className="space-y-4">
                {/* 3D Orbit Controls & Floor Tier Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900 text-white rounded-2xl border border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                      3D Orbit Controls:
                    </span>
                    <button
                      type="button"
                      onClick={() => setTilt3D((prev) => ({ ...prev, y: prev.y - 15 }))}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg font-bold border border-slate-700 transition"
                      title="Rotate Left"
                    >
                      ↺ Rotate Left
                    </button>
                    <button
                      type="button"
                      onClick={() => setTilt3D({ x: 45, y: -25 })}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg font-bold border border-slate-700 transition"
                      title="Reset Camera"
                    >
                      ⟲ Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setTilt3D((prev) => ({ ...prev, y: prev.y + 15 }))}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg font-bold border border-slate-700 transition"
                      title="Rotate Right"
                    >
                      ↻ Rotate Right
                    </button>
                  </div>

                  {/* Vastu & Elevation Orientation Compass */}
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-950/60 px-2.5 py-1 rounded-xl border border-emerald-800">
                      <span>🧭</span> Vastu Orientation: N-E Sunlit
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {activeTower?.floors?.length || 0} Levels ({activeTower?.total_units || 0} Units)
                    </span>
                  </div>
                </div>

                {/* 3D Isometric Tower Perspective Container */}
                <div className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/80 rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl overflow-hidden min-h-[550px] flex flex-col justify-end">
                  {/* Background 3D Grid Lighting */}
                  <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:20px_20px]" />
                  <div className="absolute top-4 right-4 text-[11px] font-mono font-bold text-indigo-300/60 pointer-events-none">
                    ELEVATION PERSPECTIVE: {tilt3D.x}° / {tilt3D.y}°
                  </div>

                  {/* 3D Stacked Floor Slabs */}
                  <div
                    className="w-full max-w-4xl mx-auto flex flex-col items-center gap-3 transition-transform duration-300 ease-out py-6"
                    style={{
                      transform: `perspective(1200px) rotateX(${tilt3D.x}deg) rotateZ(${tilt3D.y}deg)`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {activeTower.floors && [...activeTower.floors].reverse().map((floor: any, fIdx: number) => {
                      const isHovered = hoveredFloor === floor.id;
                      const isPenthouse = fIdx === 0;
                      const isGround = floor.floor_number === 0;

                      return (
                        <div
                          key={floor.id}
                          onMouseEnter={() => setHoveredFloor(floor.id)}
                          onMouseLeave={() => setHoveredFloor(null)}
                          className={`relative w-full rounded-2xl transition-all duration-300 p-3 sm:p-4 border ${
                            isHovered
                              ? 'bg-slate-800/95 border-indigo-400 shadow-2xl shadow-indigo-500/40 translate-z-[24px] scale-[1.03] z-30'
                              : isPenthouse
                              ? 'bg-gradient-to-r from-amber-950/90 via-slate-900/90 to-amber-950/90 border-amber-500/50 shadow-lg'
                              : isGround
                              ? 'bg-slate-900/90 border-emerald-500/40 shadow-md'
                              : 'bg-slate-900/80 border-slate-700/60 hover:border-slate-500 shadow-md'
                          }`}
                          style={{
                            boxShadow: isHovered
                              ? '0 20px 40px -10px rgba(99, 102, 241, 0.4)'
                              : '0 8px 16px -4px rgba(0, 0, 0, 0.6)',
                          }}
                        >
                          {/* Floor Level Slab Header */}
                          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-700/50 text-white">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-md font-mono font-black text-xs ${
                                isPenthouse ? 'bg-amber-500 text-black' : 'bg-slate-800 text-indigo-300 border border-indigo-700/50'
                              }`}>
                                {isGround ? 'GROUND' : `L${floor.floor_number}`}
                              </span>
                              <span className="text-xs font-bold text-slate-200">
                                {isPenthouse ? '👑 Sky Penthouse Suites' : isGround ? '🏛️ Commercial Promenade' : `Floor ${floor.floor_number}`}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                (+{(floor.floor_number * 3.2).toFixed(1)}m)
                              </span>
                            </div>

                            <span className="text-[10px] text-indigo-300 font-bold bg-indigo-950/80 px-2 py-0.5 rounded-full border border-indigo-800">
                              {floor.units?.length || 0} Units
                            </span>
                          </div>

                          {/* 3D Unit Cuboids on this Slab */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                            {floor.units && floor.units
                              .filter((unit: any) => {
                                if (statusFilter !== 'ALL' && unit.status !== statusFilter) return false;
                                if (bhkFilter !== 'ALL' && Math.floor(unit.bhk).toString() !== bhkFilter) return false;
                                if (facingFilter !== 'ALL' && (!unit.facing || !unit.facing.toLowerCase().includes(facingFilter.toLowerCase()))) return false;
                                return true;
                              })
                              .map((unit: any) => {
                                const cfg = STATUS_CONFIG[unit.status] || STATUS_CONFIG.AVAILABLE;
                                const isSelected = activeUnit?.id === unit.id;

                                return (
                                  <button
                                    key={unit.id}
                                    type="button"
                                    onClick={() => setActiveUnit(unit)}
                                    className={`relative p-2.5 rounded-xl text-left transition-all duration-200 border cursor-pointer ${
                                      isSelected
                                        ? 'ring-4 ring-indigo-400 scale-105 z-20 shadow-xl'
                                        : 'hover:scale-105 hover:-translate-y-1'
                                    } ${cfg.bg} ${cfg.text} ${cfg.border}`}
                                    style={{
                                      boxShadow: isSelected
                                        ? '0 0 20px rgba(99, 102, 241, 0.8)'
                                        : '0 4px 6px rgba(0, 0, 0, 0.3)',
                                    }}
                                  >
                                    <div className="flex items-center justify-between text-[11px] font-black">
                                      <span className="font-mono">{unit.unit_number}</span>
                                      <span className="text-[9px] bg-black/30 px-1 py-0.2 rounded font-normal">
                                        {unit.bhk}BHK
                                      </span>
                                    </div>
                                    <div className="text-[10px] opacity-90 truncate mt-0.5">
                                      {unit.carpet_area} sqft
                                    </div>
                                    <div className="text-[11px] font-bold mt-1">
                                      ₹{unit.all_inclusive_price ? (unit.all_inclusive_price / 100000).toFixed(1) + ' L' : 'Cost Sheet'}
                                    </div>
                                    <div className="mt-1 text-[8px] font-black uppercase tracking-wider bg-black/30 px-1 py-0.5 rounded text-center">
                                      {cfg.label}
                                    </div>
                                  </button>
                                );
                              })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* 2D Stack Matrix Grid */
              <div className="border border-border rounded-2xl overflow-hidden divide-y divide-border bg-muted/30">
                {activeTower.floors && [...activeTower.floors].reverse().map((floor: any) => (
                  <div key={floor.id} className="flex items-stretch bg-card hover:bg-muted/40 transition-colors">
                    {/* Floor Label */}
                    <div className="w-24 sm:w-28 flex-shrink-0 bg-muted border-e border-border flex flex-col justify-center items-center p-2 text-center">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground">Floor</span>
                      <span className="text-base font-black text-foreground font-mono">
                        {floor.floor_number === 0 ? 'G' : floor.floor_number}
                      </span>
                    </div>

                    {/* Units Row */}
                    <div className="p-3 flex-1 flex flex-wrap gap-2.5 items-center">
                      {floor.units && floor.units
                        .filter((unit: any) => {
                          if (statusFilter !== 'ALL' && unit.status !== statusFilter) return false;
                          if (bhkFilter !== 'ALL' && Math.floor(unit.bhk).toString() !== bhkFilter) return false;
                          if (facingFilter !== 'ALL' && (!unit.facing || !unit.facing.toLowerCase().includes(facingFilter.toLowerCase()))) return false;
                          return true;
                        })
                        .map((unit: any) => {
                        const cfg = STATUS_CONFIG[unit.status] || STATUS_CONFIG.AVAILABLE;
                        const isSelected = activeUnit?.id === unit.id;

                        return (
                          <button
                            key={unit.id}
                            type="button"
                            onClick={() => setActiveUnit(unit)}
                            className={`relative p-3 rounded-xl border text-start transition-all min-w-[110px] sm:min-w-[130px] flex-1 max-w-[180px] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                              isSelected 
                                ? 'ring-4 ring-indigo-500 scale-105 z-10' 
                                : 'hover:scale-[1.02]'
                            } ${cfg.bg} ${cfg.text} ${cfg.border}`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="font-mono font-black text-xs sm:text-sm tracking-tight">
                                {unit.unit_number}
                              </span>
                              <span className="text-[10px] uppercase font-bold opacity-90">
                                {unit.bhk} BHK
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-1 text-[11px] font-semibold truncate opacity-95">
                              <span>{unit.carpet_area} sq.ft</span>
                              {unit.facing && (
                                <span className="text-[9px] uppercase font-bold bg-white/20 px-1 rounded">
                                  {unit.facing}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-bold mt-1">
                              ₹{unit.all_inclusive_price ? (unit.all_inclusive_price / 100000).toFixed(1) + ' L' : 'N/A'}
                            </div>

                            {/* Status Badge */}
                            <div className="mt-2 text-[9px] font-black uppercase tracking-wider bg-black/25 px-1.5 py-0.5 rounded text-center">
                              {cfg.label}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground">
            No towers or units found for this project.
          </div>
        )}
      </div>

      {/* Cost Sheet Slide-Out Drawer / Modal */}
      {activeUnit && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-fadeIn">
          <div className="w-full max-w-lg bg-card text-card-foreground h-full shadow-soft-lg border-s border-border flex flex-col overflow-hidden animate-slideInRight">
            {/* Drawer Header */}
            <div className="p-6 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded-full border border-indigo-800">
                  Unit Cost Sheet Breakdown
                </span>
                <h3 className="text-xl font-black mt-1">
                  Unit {activeUnit.unit_number} • {activeUnit.bhk} BHK ({activeUnit.carpet_area} Sq.Ft.)
                </h3>
                <p className="text-xs text-slate-400">
                  {activeTower?.name || 'Tower'} • Floor {activeUnit.cost_sheet?.floor_number ?? 1}
                  {activeUnit.facing ? ` • ${activeUnit.facing} Facing` : ''}
                  {activeUnit.plc_charge ? ` • PLC Applied` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveUnit(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cost Sheet Content */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Status & Quick Toggle */}
              <div className="flex items-center justify-between p-3.5 bg-muted/50 rounded-2xl border border-border">
                <div>
                  <span className="text-[11px] text-muted-foreground font-semibold block">Current Unit Status</span>
                  <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-black border ${
                    STATUS_CONFIG[activeUnit.status]?.badge || 'bg-muted text-foreground'
                  }`}>
                    {STATUS_CONFIG[activeUnit.status]?.label || activeUnit.status}
                  </span>
                </div>
                {activeUnit.status === 'HOLD' && activeUnit.hold_expires_at && (
                  <div className="text-end">
                    <span className="text-[11px] text-amber-600 dark:text-amber-400 font-bold block flex items-center gap-1 justify-end">
                      <Clock className="w-3.5 h-3.5" /> Hold Window
                    </span>
                    <span className="text-xs font-mono font-bold text-foreground">
                      {new Date(activeUnit.hold_expires_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                )}
              </div>

              {/* Gender Toggle for Gujarat Registration Fee */}
              <div className="flex items-center justify-between p-3 bg-primary/10 border border-primary/20 rounded-xl">
                <span className="text-xs font-bold text-foreground">Buyer Registration Category:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setBuyerGender('MALE')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      buyerGender === 'MALE' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-background text-foreground border border-border'
                    }`}
                  >
                    Male (1% Fee)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuyerGender('FEMALE')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      buyerGender === 'FEMALE' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-background text-foreground border border-border'
                    }`}
                  >
                    Female (0% Exemption)
                  </button>
                </div>
              </div>

              {/* All-Inclusive Indian Price Breakdown Table */}
              {costSheet && (
                <div className="border border-border rounded-2xl overflow-hidden divide-y divide-border text-xs">
                  <div className="bg-muted p-3 font-extrabold text-foreground uppercase tracking-wider text-[11px]">
                    1. Base Agreement Value
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">Base Unit Rate ({costSheet.super_builtup_area} sq.ft @ ₹{costSheet.base_rate_sqft}/sqft)</span>
                    <span className="font-mono font-bold text-foreground">₹{costSheet.base_price.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">Floor Rise Charges (Floor {costSheet.floor_number})</span>
                    <span className="font-mono font-bold text-foreground">+₹{costSheet.floor_rise_total.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">Preferential Location Charge (PLC)</span>
                    <span className="font-mono font-bold text-foreground">+₹{costSheet.plc_charge.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-muted/50 flex justify-between font-bold text-foreground">
                    <span>Agreement Value (A)</span>
                    <span className="font-mono text-primary font-extrabold">₹{costSheet.agreement_value.toLocaleString()}</span>
                  </div>

                  <div className="bg-muted p-3 font-extrabold text-foreground uppercase tracking-wider text-[11px]">
                    2. Mandatory Development Charges (B)
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">Infrastructure / AEC / RUDA / Electricity / Gas</span>
                    <span className="font-mono font-bold text-foreground">₹{costSheet.infra_charges.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">Clubhouse & Community Amenities</span>
                    <span className="font-mono font-bold text-foreground">₹{costSheet.clubhouse_charges.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">Reserved Covered Parking Space</span>
                    <span className="font-mono font-bold text-foreground">₹{costSheet.parking_charges.toLocaleString()}</span>
                  </div>

                  <div className="bg-muted p-3 font-extrabold text-foreground uppercase tracking-wider text-[11px]">
                    3. Statutory Taxes & Government Duties (C)
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">Goods & Services Tax (GST @ {costSheet.gst_rate}%)</span>
                    <span className="font-mono font-bold text-foreground">₹{costSheet.gst_amount.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">Gujarat Stamp Duty ({costSheet.stamp_duty_pct}%)</span>
                    <span className="font-mono font-bold text-foreground">₹{costSheet.stamp_duty_amount.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-muted-foreground">
                      Registration Fee ({buyerGender === 'FEMALE' ? '0% Gujarat Female Benefit' : `${costSheet.registration_fee_pct}%`})
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      ₹{buyerGender === 'FEMALE' ? '0' : costSheet.registration_fee_amount.toLocaleString()}
                    </span>
                  </div>

                  {/* Grand Total Highlight Box */}
                  <div className="p-4 bg-emerald-500/15 border-t-2 border-emerald-500 flex justify-between items-center text-emerald-800 dark:text-emerald-200">
                    <div>
                      <span className="font-black text-sm block">All-Inclusive Grand Total (A+B+C)</span>
                      <span className="text-[11px] opacity-90">
                        Estimated EMI: ₹{costSheet.estimated_monthly_emi.toLocaleString()}/mo
                      </span>
                    </div>
                    <span className="font-black text-lg font-mono">
                      {costSheet.formatted_grand_total}
                    </span>
                  </div>
                </div>
              )}

              {/* Role-Appropriate Action Buttons */}
              <div className="space-y-3 pt-2">
                {isStaff || userRole.startsWith('BUILDER') ? (
                  <>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                      Builder Staff State Controls
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleTransition('HOLD', 'Held by Sales Executive')}
                        disabled={transitioning || activeUnit.status === 'HOLD'}
                        className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs disabled:opacity-40 transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Clock className="w-4 h-4" /> Put on 60m Hold
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTransition('AVAILABLE', 'Released hold back to open inventory')}
                        disabled={transitioning || activeUnit.status === 'AVAILABLE'}
                        className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs disabled:opacity-40 transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Release to Available
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTransition('BOOKED', 'Customer booking token confirmed')}
                        disabled={transitioning || activeUnit.status === 'BOOKED'}
                        className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs disabled:opacity-40 transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Bookmark className="w-4 h-4" /> Mark Booked
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTransition('BLOCKED', 'Management lock / VVIP reserved')}
                        disabled={transitioning || activeUnit.status === 'BLOCKED'}
                        className="p-2.5 rounded-xl bg-slate-600 hover:bg-slate-700 text-white font-bold text-xs disabled:opacity-40 transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Lock className="w-4 h-4" /> Management Block
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => toast.success('Official PDF Cost Sheet downloaded!')}
                      className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Download className="w-4 h-4" /> Download Official Cost Sheet PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => toast.success('Enquiry sent to builder sales desk!')}
                      className="w-full py-2.5 bg-muted hover:bg-muted/80 text-foreground rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Building2 className="w-4 h-4" /> Request Site Visit for Unit {activeUnit.unit_number}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
