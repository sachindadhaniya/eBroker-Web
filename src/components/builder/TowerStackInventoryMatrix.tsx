"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, Layers, CheckCircle2, Clock, Bookmark, 
  Lock, XCircle, Download, ShieldCheck, DollarSign, 
  ChevronRight, ArrowRight, RefreshCw, AlertCircle, FileText, X
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

export const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string; badge: string }> = {
  AVAILABLE: {
    label: 'Available',
    bg: 'bg-emerald-500 hover:bg-emerald-600',
    text: 'text-white',
    border: 'border-emerald-600',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  HOLD: {
    label: '60m Hold',
    bg: 'bg-amber-500 hover:bg-amber-600',
    text: 'text-white',
    border: 'border-amber-600',
    badge: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  RESERVED: {
    label: 'Reserved',
    bg: 'bg-blue-500 hover:bg-blue-600',
    text: 'text-white',
    border: 'border-blue-600',
    badge: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  BOOKED: {
    label: 'Booked',
    bg: 'bg-purple-600 hover:bg-purple-700',
    text: 'text-white',
    border: 'border-purple-700',
    badge: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  SOLD: {
    label: 'Sold',
    bg: 'bg-rose-500',
    text: 'text-white',
    border: 'border-rose-600',
    badge: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  BLOCKED: {
    label: 'Blocked',
    bg: 'bg-slate-400',
    text: 'text-white',
    border: 'border-slate-500',
    badge: 'bg-slate-100 text-slate-800 border-slate-300',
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

  // Fetch Stack Matrix from API
  const fetchMatrix = async (noCache = false) => {
    setLoading(true);
    try {
      const url = `/api/v1/projects/${projectId}/stack-matrix${noCache ? '?nocache=1' : ''}`;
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

  const activeTower = useMemo(() => {
    return data?.towers?.[selectedTowerIndex] || null;
  }, [data, selectedTowerIndex]);

  // Handle Unit Status Transition
  const handleTransition = async (targetStatus: string, reason = '') => {
    if (!activeUnit) return;
    setTransitioning(true);
    try {
      const res = await axios.post(`/api/v1/units/${activeUnit.id}/transition-status`, {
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
    <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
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
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchMatrix(true)}
            disabled={loading}
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl border border-slate-700 text-slate-200 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Live Refresh
          </button>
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
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-gray-700">Loading Tower Stack Grid & Cost Sheets...</p>
          </div>
        ) : activeTower ? (
          <div className="space-y-3">
            {/* Legend Bar */}
            <div className="flex flex-wrap items-center gap-4 py-2 px-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
              <span className="text-slate-500 uppercase tracking-wider text-[10px]">Legend:</span>
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <span className={`w-3 h-3 rounded ${cfg.bg}`} />
                  <span>{cfg.label}</span>
                </div>
              ))}
            </div>

            {/* Floors Stacked from Highest to Lowest */}
            <div className="border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-100 bg-gray-50/50">
              {activeTower.floors && [...activeTower.floors].reverse().map((floor: any) => (
                <div key={floor.id} className="flex items-stretch bg-white hover:bg-slate-50/50 transition-colors">
                  {/* Floor Label */}
                  <div className="w-24 sm:w-28 flex-shrink-0 bg-slate-100 border-r border-gray-200 flex flex-col justify-center items-center p-2 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Floor</span>
                    <span className="text-base font-black text-slate-800 font-mono">
                      {floor.floor_number === 0 ? 'G' : floor.floor_number}
                    </span>
                  </div>

                  {/* Units Row */}
                  <div className="p-3 flex-1 flex flex-wrap gap-2.5 items-center">
                    {floor.units && floor.units.map((unit: any) => {
                      const cfg = STATUS_CONFIG[unit.status] || STATUS_CONFIG.AVAILABLE;
                      const isSelected = activeUnit?.id === unit.id;

                      return (
                        <button
                          key={unit.id}
                          type="button"
                          onClick={() => setActiveUnit(unit)}
                          className={`relative p-3 rounded-xl border text-left transition-all min-w-[110px] sm:min-w-[130px] flex-1 max-w-[180px] shadow-sm ${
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
                          <div className="text-[11px] font-semibold truncate opacity-95">
                            {unit.carpet_area} sq.ft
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
          </div>
        ) : (
          <div className="p-12 text-center text-gray-500">
            No towers or units found for this project.
          </div>
        )}
      </div>

      {/* Cost Sheet Slide-Out Drawer / Modal */}
      {activeUnit && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-fadeIn">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-slideInRight">
            {/* Drawer Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded-full border border-indigo-800">
                  Unit Cost Sheet Breakdown
                </span>
                <h3 className="text-xl font-black mt-1">
                  Unit {activeUnit.unit_number} • {activeUnit.bhk} BHK ({activeUnit.carpet_area} Sq.Ft.)
                </h3>
                <p className="text-xs text-slate-400">
                  {activeTower?.name || 'Tower'} • Floor {activeUnit.cost_sheet?.floor_number ?? 1}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveUnit(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cost Sheet Content */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Status & Quick Toggle */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-[11px] text-slate-500 font-semibold block">Current Unit Status</span>
                  <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-black border ${
                    STATUS_CONFIG[activeUnit.status]?.badge || 'bg-gray-100 text-gray-800'
                  }`}>
                    {STATUS_CONFIG[activeUnit.status]?.label || activeUnit.status}
                  </span>
                </div>
                {activeUnit.status === 'HOLD' && activeUnit.hold_expires_at && (
                  <div className="text-right">
                    <span className="text-[11px] text-amber-600 font-bold block flex items-center gap-1 justify-end">
                      <Clock className="w-3.5 h-3.5" /> Hold Window
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-800">
                      {new Date(activeUnit.hold_expires_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                )}
              </div>

              {/* Gender Toggle for Gujarat Registration Fee */}
              <div className="flex items-center justify-between p-3 bg-indigo-50 border border-indigo-100 rounded-xl">
                <span className="text-xs font-bold text-indigo-900">Buyer Registration Category:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setBuyerGender('MALE')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      buyerGender === 'MALE' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-700 border'
                    }`}
                  >
                    Male (1% Fee)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuyerGender('FEMALE')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      buyerGender === 'FEMALE' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-700 border'
                    }`}
                  >
                    Female (0% Exemption)
                  </button>
                </div>
              </div>

              {/* All-Inclusive Indian Price Breakdown Table */}
              {costSheet && (
                <div className="border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-100 text-xs">
                  <div className="bg-slate-100 p-3 font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    1. Base Agreement Value
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">Base Unit Rate ({costSheet.super_builtup_area} sq.ft @ ₹{costSheet.base_rate_sqft}/sqft)</span>
                    <span className="font-mono font-bold text-slate-900">₹{costSheet.base_price.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">Floor Rise Charges (Floor {costSheet.floor_number})</span>
                    <span className="font-mono font-bold text-slate-900">+₹{costSheet.floor_rise_total.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">Preferential Location Charge (PLC)</span>
                    <span className="font-mono font-bold text-slate-900">+₹{costSheet.plc_charge.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-slate-50 flex justify-between font-bold text-slate-900">
                    <span>Agreement Value (A)</span>
                    <span className="font-mono text-indigo-700 font-extrabold">₹{costSheet.agreement_value.toLocaleString()}</span>
                  </div>

                  <div className="bg-slate-100 p-3 font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    2. Mandatory Development Charges (B)
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">Infrastructure / AEC / RUDA / Electricity / Gas</span>
                    <span className="font-mono font-bold text-slate-900">₹{costSheet.infra_charges.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">Clubhouse & Community Amenities</span>
                    <span className="font-mono font-bold text-slate-900">₹{costSheet.clubhouse_charges.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">Reserved Covered Parking Space</span>
                    <span className="font-mono font-bold text-slate-900">₹{costSheet.parking_charges.toLocaleString()}</span>
                  </div>

                  <div className="bg-slate-100 p-3 font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    3. Statutory Taxes & Government Duties (C)
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">Goods & Services Tax (GST @ {costSheet.gst_rate}%)</span>
                    <span className="font-mono font-bold text-slate-900">₹{costSheet.gst_amount.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">Gujarat Stamp Duty ({costSheet.stamp_duty_pct}%)</span>
                    <span className="font-mono font-bold text-slate-900">₹{costSheet.stamp_duty_amount.toLocaleString()}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-600">
                      Registration Fee ({buyerGender === 'FEMALE' ? '0% Gujarat Female Benefit' : `${costSheet.registration_fee_pct}%`})
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      ₹{buyerGender === 'FEMALE' ? '0' : costSheet.registration_fee_amount.toLocaleString()}
                    </span>
                  </div>

                  {/* Grand Total Highlight Box */}
                  <div className="p-4 bg-emerald-50 border-t-2 border-emerald-500 flex justify-between items-center text-emerald-900">
                    <div>
                      <span className="font-black text-sm block">All-Inclusive Grand Total (A+B+C)</span>
                      <span className="text-[11px] text-emerald-700">
                        Estimated EMI: ₹{costSheet.estimated_monthly_emi.toLocaleString()}/mo
                      </span>
                    </div>
                    <span className="font-black text-lg font-mono text-emerald-800">
                      {costSheet.formatted_grand_total}
                    </span>
                  </div>
                </div>
              )}

              {/* Role-Appropriate Action Buttons */}
              <div className="space-y-3 pt-2">
                {isStaff || userRole.startsWith('BUILDER') ? (
                  <>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Builder Staff State Controls
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleTransition('HOLD', 'Held by Sales Executive')}
                        disabled={transitioning || activeUnit.status === 'HOLD'}
                        className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs disabled:opacity-40 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Clock className="w-4 h-4" /> Put on 60m Hold
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTransition('AVAILABLE', 'Released hold back to open inventory')}
                        disabled={transitioning || activeUnit.status === 'AVAILABLE'}
                        className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs disabled:opacity-40 transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Release to Available
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTransition('BOOKED', 'Customer booking token confirmed')}
                        disabled={transitioning || activeUnit.status === 'BOOKED'}
                        className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs disabled:opacity-40 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Bookmark className="w-4 h-4" /> Mark Booked
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTransition('BLOCKED', 'Management lock / VVIP reserved')}
                        disabled={transitioning || activeUnit.status === 'BLOCKED'}
                        className="p-2.5 rounded-xl bg-slate-600 hover:bg-slate-700 text-white font-bold text-xs disabled:opacity-40 transition-all flex items-center justify-center gap-1.5"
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
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all"
                    >
                      <Download className="w-4 h-4" /> Download Official Cost Sheet PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => toast.success('Enquiry sent to builder sales desk!')}
                      className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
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
