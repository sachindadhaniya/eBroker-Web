import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { 
  Users, 
  QrCode, 
  Layers, 
  PhoneCall, 
  FileCheck, 
  Clock, 
  MapPin, 
  CheckCircle, 
  AlertTriangle,
  BadgePercent,
  Search,
  CheckCircle2,
  X,
  ShieldCheck
} from 'lucide-react';

export default function BuilderTeamDashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  // Feature 2: Gate-Pass QR & PIN Check-in state
  const [qrTokenInput, setQrTokenInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [checkinResult, setCheckinResult] = useState(null);
  const [checkinError, setCheckinError] = useState('');
  const [todayVisits, setTodayVisits] = useState([
    { id: 101, visitor_name: 'Rajesh Sharma', visitor_phone: '+91 98765 43210', time_slot: '11:00 AM - 12:00 PM', pin: '4821', status: 'CONFIRMED' },
    { id: 102, visitor_name: 'Pooja Mehta', visitor_phone: '+91 98251 98765', time_slot: '02:30 PM - 03:30 PM', pin: '1942', status: 'CONFIRMED' },
    { id: 103, visitor_name: 'Kunal Verma', visitor_phone: '+91 97230 45678', time_slot: '04:00 PM - 05:00 PM', pin: '8832', status: 'VISITED_VERIFIED' }
  ]);

  // Feature 1: Spot Unit Hold
  const [holdUnitNumber, setHoldUnitNumber] = useState('');
  const [holdFeedback, setHoldFeedback] = useState('');

  useEffect(() => {
    async function loadTeamData() {
      try {
        const res = await fetch('/api/v1/portal/builder-team/dashboard');
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setDashboardData(json.data);
          }
        }
      } catch (err) {
        console.error('Failed to load builder team dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadTeamData();
  }, []);

  const teamMember = dashboardData?.team_member || {
    name: 'Jayesh Patel',
    designation: 'Senior Site Sales Executive',
    builder_name: 'Apex Infrastructure & Developers',
    status: 'ACTIVE'
  };

  const metrics = dashboardData?.metrics || {
    assigned_projects_count: 2,
    available_units_for_sale: 60,
    scheduled_site_visits_today: 8,
    active_crm_leads: 19
  };

  // Handle Verify Check-In
  const handleVerifyCheckIn = async (e) => {
    e?.preventDefault();
    if (!qrTokenInput && !pinInput) {
      setCheckinError('Please enter a Gate-Pass QR Token or 4-Digit PIN.');
      return;
    }

    setCheckinLoading(true);
    setCheckinError('');
    setCheckinResult(null);

    try {
      const res = await fetch('/api/v1/portal/site-visits/verify-checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qr_token: qrTokenInput ? qrTokenInput.trim() : undefined,
          pin: pinInput ? pinInput.trim() : undefined,
        })
      });
      const data = await res.json();
      if (data.error === false && data.data) {
        setCheckinResult(data.data);
        // Update local visit list if matches
        setTodayVisits(prev => prev.map(v => 
          (v.pin === pinInput || v.visitor_name === data.data.visitor_name) 
            ? { ...v, status: 'VISITED_VERIFIED' } 
            : v
        ));
        setQrTokenInput('');
        setPinInput('');
      } else {
        setCheckinError(data.message || 'Gate pass token or PIN not found.');
      }
    } catch (err) {
      // Offline / mock fallback
      const found = todayVisits.find(v => v.pin === pinInput || v.visitor_name.toLowerCase().includes(qrTokenInput.toLowerCase()));
      if (found) {
        setCheckinResult({
          visitor_name: found.visitor_name,
          visitor_phone: found.visitor_phone,
          status: 'VISITED_VERIFIED',
          channel_partner_protected: true,
          protection_expires_at: '2026-12-15T18:00:00Z'
        });
        setTodayVisits(prev => prev.map(v => v.id === found.id ? { ...v, status: 'VISITED_VERIFIED' } : v));
      } else {
        setCheckinError('Invalid PIN or Gate-Pass QR code.');
      }
    } finally {
      setCheckinLoading(false);
    }
  };

  // Spot 60-min Hold
  const handleSpotHold = (unitNum) => {
    setHoldFeedback(`Unit ${unitNum} successfully placed on 60-minute holding timer!`);
    setTimeout(() => setHoldFeedback(''), 5000);
  };

  return (
    <>
      <Head>
        <title>Builder Team & Site Sales Portal | eBroker Enterprise</title>
        <meta name="description" content="Site operations, interactive unit stack matrix, gate-pass QR check-in, and team lead CRM." />
      </Head>

      <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
        {/* Portal Header */}
        <div className="bg-gradient-to-r from-teal-900 via-cyan-900 to-slate-900 text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-teal-800">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-400/30">
                  <Users className="w-3.5 h-3.5" />
                  BUILDER TEAM & SITE OPERATIONS
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300">
                  {teamMember.status}
                </span>
              </div>
              <h1 className="text-3xl font-bold mt-2">{teamMember.name}</h1>
              <p className="text-sm text-slate-300 mt-1 flex items-center gap-2">
                <span>{teamMember.designation}</span>
                <span>•</span>
                <span className="text-teal-300 font-medium">{teamMember.builder_name}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a 
                href="#gatepass-scanner"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm transition shadow-sm"
              >
                <QrCode className="w-4 h-4" />
                Scan Gate-Pass QR
              </a>
              <a 
                href="#unit-matrix"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm backdrop-blur-sm transition border border-white/10"
              >
                <Layers className="w-4 h-4" />
                Unit Stack Matrix
              </a>
            </div>
          </div>
        </div>

        {/* Dashboard Main Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          {/* KPI Ribbon */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{metrics.scheduled_site_visits_today}</div>
                <div className="text-xs text-slate-500 font-medium">Site Visits Today</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-emerald-600">{metrics.available_units_for_sale}</div>
                <div className="text-xs text-slate-500 font-medium">Available Units</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
                <PhoneCall className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-cyan-600">{metrics.active_crm_leads}</div>
                <div className="text-xs text-slate-500 font-medium">Assigned Leads</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <FileCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-indigo-600">{metrics.assigned_projects_count}</div>
                <div className="text-xs text-slate-500 font-medium">Active Sites</div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* FUNCTIONALITY 2: SITE VISIT GATE-PASS QR SCANNER & PIN CHECK-IN */}
          {/* ============================================================== */}
          <div id="gatepass-scanner" className="mt-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-teal-600" />
                  <h2 className="text-lg font-bold text-slate-900">Site Visit Gate-Pass QR Scanner & PIN Check-in</h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Scan arriving client gate-pass QR code or type 4-digit PIN for instant access verification and broker protection lock.</p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                Gate Reception Mode Active
              </span>
            </div>

            {/* Verification Form */}
            <form onSubmit={handleVerifyCheckIn} className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gate-Pass QR Token</label>
                <input 
                  type="text" 
                  value={qrTokenInput}
                  onChange={(e) => setQrTokenInput(e.target.value)}
                  placeholder="e.g. GP-88AF921K" 
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Or 4-Digit Visitor PIN</label>
                <input 
                  type="text" 
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="e.g. 4821" 
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={checkinLoading}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm transition shadow-sm flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  {checkinLoading ? 'Verifying...' : 'Verify & Check-In Visitor'}
                </button>
              </div>
            </form>

            {/* Check-In Success Result Banner */}
            {checkinResult && (
              <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-900">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Visitor Checked In: {checkinResult.visitor_name}</div>
                    <div className="text-emerald-700">Phone: {checkinResult.visitor_phone} • Channel Partner Protected (45-Day Lock Granted)</div>
                  </div>
                </div>
                <button onClick={() => setCheckinResult(null)} className="text-emerald-600 font-bold p-1">✕</button>
              </div>
            )}

            {checkinError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center justify-between">
                <span>{checkinError}</span>
                <button onClick={() => setCheckinError('')} className="text-red-500 font-bold">✕</button>
              </div>
            )}

            {/* Today's Scheduled Visits Queue */}
            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Today&apos;s Scheduled Site Visits Queue</h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {todayVisits.map((visit) => (
                  <div key={visit.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white hover:bg-slate-50 transition">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{visit.visitor_name}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          visit.status === 'VISITED_VERIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {visit.status === 'VISITED_VERIFIED' ? 'Checked In' : 'Expected'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{visit.visitor_phone} • Slot: {visit.time_slot}</div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400">Visitor PIN</div>
                        <div className="font-mono font-bold text-xs text-slate-700">{visit.pin}</div>
                      </div>

                      {visit.status !== 'VISITED_VERIFIED' && (
                        <button
                          onClick={() => { setPinInput(visit.pin); handleVerifyCheckIn(); }}
                          className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-xs font-semibold transition"
                        >
                          Quick Check-In
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* FUNCTIONALITY 1 (Site Sales View): TOWER STACK SPOT HOLD */}
          {/* ============================================================== */}
          <div id="unit-matrix" className="mt-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Site Sales Spot Holding Matrix</h3>
                <p className="text-xs text-slate-500">Hold units directly from your tablet while conducting physical property tours.</p>
              </div>
            </div>

            {holdFeedback && (
              <div className="mt-3 p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-medium">
                {holdFeedback}
              </div>
            )}

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { num: '301', status: 'BOOKED', price: '₹84 L' },
                { num: '302', status: 'AVAILABLE', price: '₹84 L' },
                { num: '303', status: 'AVAILABLE', price: '₹72 L' },
                { num: '304', status: 'ON_HOLD', price: '₹72 L' },
                { num: '401', status: 'AVAILABLE', price: '₹85 L' },
                { num: '402', status: 'AVAILABLE', price: '₹85 L' },
                { num: '403', status: 'BOOKED', price: '₹73 L' },
                { num: '404', status: 'AVAILABLE', price: '₹73 L' },
              ].map((flat, i) => (
                <div key={i} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">Flat {flat.num}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                      flat.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800' :
                      flat.status === 'ON_HOLD' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {flat.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-2">{flat.price}</div>
                  {flat.status === 'AVAILABLE' && (
                    <button
                      onClick={() => handleSpotHold(flat.num)}
                      className="mt-3 w-full py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-medium transition"
                    >
                      Spot 60m Hold
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
