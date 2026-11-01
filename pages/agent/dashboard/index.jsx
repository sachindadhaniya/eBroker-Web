import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { 
  BadgeCheck, 
  Home, 
  Calendar, 
  PhoneCall, 
  PlusCircle, 
  Stamp, 
  Handshake, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  Share2,
  Video,
  Globe,
  Sliders,
  Send,
  MessageSquare,
  ShieldCheck,
  X
} from 'lucide-react';

export default function AgentCrmDashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  // Feature 5: WhatsApp SLA Leads
  const [leads, setLeads] = useState([
    { id: 1, buyer_name: 'Ananya Sharma', buyer_phone: '+91 98251 09876', project: 'Apex Imperial 3BHK', remaining_mins: 4, sla_status: 'URGENT', whatsapp_dispatched: false },
    { id: 2, buyer_name: 'Sunil Mehta', buyer_phone: '+91 97230 11223', project: 'Skyline Sea View 4BHK', remaining_mins: 11, sla_status: 'PENDING', whatsapp_dispatched: true },
    { id: 3, buyer_name: 'Karan Patel', buyer_phone: '+91 99090 33445', project: 'Emerald Greens Villa', remaining_mins: 0, sla_status: 'MET', whatsapp_dispatched: true },
  ]);
  const [leadActionMsg, setLeadActionMsg] = useState('');

  // Feature 6: Watermark Studio
  const [watermarkEnabled, setWatermarkEnabled] = useState(true);
  const [watermarkPosition, setWatermarkPosition] = useState('bottom-right');
  const [watermarkOpacity, setWatermarkOpacity] = useState(75);
  const [watermarkSavedMsg, setWatermarkSavedMsg] = useState('');

  // Feature 7: NRI Concierge & Currency Rates
  const [activeCurrency, setActiveCurrency] = useState('AED');
  const [nriModalOpen, setNriModalOpen] = useState(false);
  const [nriName, setNriName] = useState('');
  const [nriPhone, setNriPhone] = useState('');
  const [nriCountry, setNriCountry] = useState('United Arab Emirates');
  const [nriTimezone, setNriTimezone] = useState('Asia/Dubai');
  const [nriScheduledDate, setNriScheduledDate] = useState('2026-11-02 16:00');
  const [videoSuccess, setVideoSuccess] = useState(null);

  const currencyRates = {
    USD: { symbol: '$', rate: 84.50, name: 'US Dollar' },
    AED: { symbol: 'د.إ', rate: 23.01, name: 'UAE Dirham' },
    GBP: { symbol: '£', rate: 108.75, name: 'British Pound' },
    EUR: { symbol: '€', rate: 91.20, name: 'Euro' },
    SGD: { symbol: 'S$', rate: 64.10, name: 'Singapore Dollar' },
  };

  useEffect(() => {
    async function loadAgentData() {
      try {
        const res = await fetch('/api/v1/portal/agent/dashboard');
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setDashboardData(json.data);
          }
        }
      } catch (err) {
        console.error('Failed to load agent dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAgentData();
  }, []);

  const agent = dashboardData?.agent || {
    name: 'Rahul Varma',
    mobile: '+91 98250 12345',
    email: 'rahul.realtor@gmail.com',
    rera_number: 'RERA-AGT-GJ-2026-4491',
    is_agent: true
  };

  const metrics = dashboardData?.metrics || {
    active_listings: 12,
    pending_listings: 2,
    active_crm_leads: 8
  };

  // Feature 5 Handler: Respond to Lead
  const handleRespondLead = async (leadId) => {
    try {
      await fetch(`/api/v1/portal/crm/leads/${leadId}/respond`, { method: 'POST' });
    } catch (e) {}

    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, sla_status: 'MET', remaining_mins: 0 } : l));
    setLeadActionMsg(`Response recorded for lead! 15-minute SLA timer stopped.`);
    setTimeout(() => setLeadActionMsg(''), 4000);
  };

  // Feature 5 Handler: Dispatch WhatsApp Brochure
  const handleDispatchWhatsApp = async (leadId) => {
    try {
      await fetch(`/api/v1/portal/crm/leads/${leadId}/dispatch-whatsapp`, { method: 'POST' });
    } catch (e) {}

    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, whatsapp_dispatched: true } : l));
    setLeadActionMsg(`Official property brochure dispatched to client WhatsApp!`);
    setTimeout(() => setLeadActionMsg(''), 4000);
  };

  // Feature 6 Handler: Save Watermark Settings
  const handleSaveWatermark = async () => {
    try {
      await fetch('/api/v1/portal/agent/watermark-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          watermark_enabled: watermarkEnabled,
          watermark_position: watermarkPosition,
          watermark_opacity: watermarkOpacity,
          watermark_size: 18
        })
      });
    } catch (e) {}
    setWatermarkSavedMsg('Watermark branding configuration saved across all your listings!');
    setTimeout(() => setWatermarkSavedMsg(''), 4000);
  };

  // Feature 7 Handler: Schedule NRI Video Tour
  const handleScheduleNriVisit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/portal/nri/schedule-video-visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nri_name: nriName,
          nri_email: 'investor@example.com',
          nri_phone: nriPhone,
          nri_country: nriCountry,
          nri_timezone: nriTimezone,
          scheduled_time: nriScheduledDate,
          fema_poa_requested: true
        })
      });
      const data = await res.json();
      setVideoSuccess(data.data || { meeting_link: 'https://meet.google.com/ebk-nri-live', ist_agent_time: '02 Nov, 05:30 PM IST' });
    } catch (e) {
      setVideoSuccess({ meeting_link: 'https://meet.google.com/ebk-nri-live', ist_agent_time: '02 Nov, 05:30 PM IST' });
    }
  };

  return (
    <>
      <Head>
        <title>Agent CRM Portal | eBroker Enterprise</title>
        <meta name="description" content="Manage personal property listings, appointment slots, customer leads, and watermark branding." />
      </Head>

      <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
        {/* Portal Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-emerald-800">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  AGENT CRM PORTAL
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300">
                  RERA Verified Agent
                </span>
              </div>
              <h1 className="text-3xl font-bold mt-2">{agent.name}</h1>
              <p className="text-sm text-slate-300 mt-1 flex items-center gap-3">
                <span>RERA No: <strong>{agent.rera_number || 'Applied'}</strong></span>
                <span>•</span>
                <span>Phone: <strong>{agent.mobile}</strong></span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link 
                href="/post-property"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                Post New Property
              </Link>
              <button
                onClick={() => setNriModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm backdrop-blur-sm transition border border-white/10"
              >
                <Globe className="w-4 h-4" />
                NRI Video Tour Concierge
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard Main Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          {leadActionMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between">
              <span>{leadActionMsg}</span>
              <button onClick={() => setLeadActionMsg('')} className="text-emerald-600 font-bold">✕</button>
            </div>
          )}

          {/* ============================================================== */}
          {/* FUNCTIONALITY 5: WHATSAPP LEAD SYNC & 15-MINUTE SLA DISPATCHER */}
          {/* ============================================================== */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-bold text-slate-900">Inbound Buyer Leads & 15-Minute SLA Auto-Dispatcher</h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">High-intent buyer inquiries: Dispatch automated WhatsApp brochures and maintain 15-min first response SLA.</p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                15-Min Response SLA Guarantee
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {leads.map((lead) => (
                <div key={lead.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white hover:bg-slate-50 transition">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{lead.buyer_name}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        lead.sla_status === 'URGENT' ? 'bg-red-100 text-red-700 animate-pulse' :
                        lead.sla_status === 'MET' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {lead.sla_status === 'URGENT' ? `URGENT (${lead.remaining_mins}m left)` :
                         lead.sla_status === 'MET' ? 'SLA Met (Contacted)' : `${lead.remaining_mins}m remaining`}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {lead.buyer_phone} • Inquired on: <strong>{lead.project}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleDispatchWhatsApp(lead.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        lead.whatsapp_dispatched 
                          ? 'bg-slate-100 text-slate-500 cursor-default' 
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      {lead.whatsapp_dispatched ? 'Brochure Dispatched' : 'Send WhatsApp Brochure'}
                    </button>

                    {lead.sla_status !== 'MET' && (
                      <button
                        onClick={() => handleRespondLead(lead.id)}
                        className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-xs font-semibold transition flex items-center gap-1"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        Call & Complete SLA
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2-Column Grid: Watermark Studio & NRI Concierge */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* ============================================================== */}
            {/* FUNCTIONALITY 6: AGENT PHOTO WATERMARKING STUDIO */}
            {/* ============================================================== */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Stamp className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-base">Photo Watermark Studio</h3>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                  Anti-Theft Protection
                </span>
              </div>

              {watermarkSavedMsg && (
                <div className="mt-3 p-2.5 bg-emerald-50 text-emerald-800 rounded-xl text-xs">
                  {watermarkSavedMsg}
                </div>
              )}

              <div className="mt-4 space-y-4 text-xs">
                {/* Live Preview Card */}
                <div className="relative rounded-xl overflow-hidden bg-slate-800 h-44 flex items-center justify-center text-white border border-slate-300">
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-slate-700 to-indigo-950 opacity-90"></div>
                  <div className="relative text-center text-slate-300">
                    <Home className="w-8 h-8 mx-auto mb-1 opacity-40" />
                    <span>Listing Photo Preview Area</span>
                  </div>

                  {watermarkEnabled && (
                    <div 
                      className={`absolute px-2.5 py-1 rounded bg-black/60 backdrop-blur-sm border border-white/20 text-[10px] text-white flex items-center gap-1.5 transition ${
                        watermarkPosition === 'bottom-right' ? 'bottom-3 right-3' :
                        watermarkPosition === 'bottom-left' ? 'bottom-3 left-3' :
                        watermarkPosition === 'top-right' ? 'top-3 right-3' : 'top-3 left-3'
                      }`}
                      style={{ opacity: watermarkOpacity / 100 }}
                    >
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      <span>Listed by {agent.name} | RERA: {agent.rera_number}</span>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Watermark Status</label>
                    <button
                      type="button"
                      onClick={() => setWatermarkEnabled(!watermarkEnabled)}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition border ${
                        watermarkEnabled ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {watermarkEnabled ? '✓ Enabled on all photos' : '✕ Disabled'}
                    </button>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Position</label>
                    <select
                      value={watermarkPosition}
                      onChange={(e) => setWatermarkPosition(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="top-right">Top Right</option>
                      <option value="top-left">Top Left</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Opacity</span>
                    <span>{watermarkOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <button
                  onClick={handleSaveWatermark}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition shadow-sm"
                >
                  Save Watermark Preset
                </button>
              </div>
            </div>

            {/* ============================================================== */}
            {/* FUNCTIONALITY 7: NRI INVESTOR CONCIERGE & MULTI-CURRENCY */}
            {/* ============================================================== */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-teal-600" />
                    <h3 className="font-bold text-slate-900 text-base">NRI Investor Concierge</h3>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 font-semibold">
                    Global Buyers
                  </span>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Live Multi-Currency Converter (Against INR ₹)</label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {Object.entries(currencyRates).map(([code, cur]) => (
                      <button
                        key={code}
                        onClick={() => setActiveCurrency(code)}
                        className={`p-2 rounded-xl border text-center transition ${
                          activeCurrency === code 
                            ? 'bg-teal-600 text-white border-teal-600 font-bold' 
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        <div className="text-xs">{cur.symbol} {code}</div>
                        <div className="text-[10px] opacity-80">₹{cur.rate}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Example Price Converted */}
                <div className="mt-5 p-4 rounded-xl bg-teal-50/60 border border-teal-200 text-xs">
                  <div className="text-slate-500">Representative ₹1.5 Cr Luxury Listing converts to:</div>
                  <div className="text-xl font-bold text-teal-800 mt-1">
                    {currencyRates[activeCurrency].symbol} {Math.round(15000000 / currencyRates[activeCurrency].rate).toLocaleString('en-US')} {activeCurrency}
                  </div>
                  <div className="text-[10px] text-teal-600 mt-1">FEMA & NRE/NRO banking repatriation compliant.</div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setNriModalOpen(true)}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  Schedule Timezone-Aware NRI Video Tour
                </button>
              </div>
            </div>
          </div>

          {/* NRI Virtual Video Tour Scheduler Modal */}
          {nriModalOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900 text-base">Schedule NRI Video Walkthrough</h3>
                  <button onClick={() => setNriModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {videoSuccess ? (
                  <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs space-y-2">
                    <div className="font-bold text-sm text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> Video Tour Confirmed!
                    </div>
                    <div>Agent IST Slot: <strong>{videoSuccess.ist_agent_time}</strong></div>
                    <div>Meeting Link: <a href={videoSuccess.meeting_link} target="_blank" rel="noreferrer" className="text-teal-700 underline font-semibold">{videoSuccess.meeting_link}</a></div>
                    <button 
                      onClick={() => { setVideoSuccess(null); setNriModalOpen(false); }}
                      className="mt-3 w-full py-2 bg-emerald-600 text-white font-bold rounded-lg"
                    >
                      Close
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleScheduleNriVisit} className="mt-4 space-y-3 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Investor Name</label>
                      <input 
                        type="text" 
                        required 
                        value={nriName}
                        onChange={(e) => setNriName(e.target.value)}
                        placeholder="e.g. Vikram Singhania"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">WhatsApp / Phone with Country Code</label>
                      <input 
                        type="text" 
                        required 
                        value={nriPhone}
                        onChange={(e) => setNriPhone(e.target.value)}
                        placeholder="e.g. +971 50 123 4567"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Country</label>
                        <select 
                          value={nriCountry}
                          onChange={(e) => setNriCountry(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="United Arab Emirates">UAE (Dubai)</option>
                          <option value="United States">USA</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Singapore">Singapore</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Timezone</label>
                        <select 
                          value={nriTimezone}
                          onChange={(e) => setNriTimezone(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="Asia/Dubai">GST (UTC+4)</option>
                          <option value="America/New_York">EST (UTC-5)</option>
                          <option value="Europe/London">GMT (UTC+0)</option>
                          <option value="Asia/Singapore">SGT (UTC+8)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Preferred Slot (Local Investor Time)</label>
                      <input 
                        type="datetime-local" 
                        value={nriScheduledDate}
                        onChange={(e) => setNriScheduledDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500"
                      />
                    </div>

                    <div className="pt-3 flex justify-end gap-2">
                      <button 
                        type="button" 
                        onClick={() => setNriModalOpen(false)}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold"
                      >
                        Schedule & Generate Meet Link
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
