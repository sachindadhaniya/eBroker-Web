"use client";
import React, { useState, useEffect } from "react";
import {
  Globe,
  Video,
  Clock,
  DollarSign,
  Calendar,
  User,
  Phone,
  Link as LinkIcon,
  CheckCircle,
  ExternalLink,
  Plus,
  Send,
  Building2,
  RefreshCw,
  Inbox,
  UserCheck
} from "lucide-react";
import toast from "react-hot-toast";

export default function AgencyNriConciergePage() {
  const [inrAmount, setInrAmount] = useState(35000000); // 3.5 Crore default
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [tours, setTours] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fleetAgents = [
    { id: 1, name: "Rajesh Sharma (Senior NRI Desk)" },
    { id: 2, name: "Priya Patel (GCC & Dubai Desk)" },
    { id: 3, name: "Amitabh Verma (US & UK Desk)" }
  ];

  // Interbank currency rates relative to 1 INR
  const rates = {
    USD: 0.0118,
    AED: 0.0433,
    GBP: 0.0093,
    EUR: 0.0109,
    SGD: 0.0157,
    CAD: 0.0163,
    AUD: 0.0179
  };

  const currencySymbols = {
    USD: "$",
    AED: "AED ",
    GBP: "£",
    EUR: "€",
    SGD: "S$",
    CAD: "C$",
    AUD: "A$"
  };

  // Clock ticker
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const formatTzTime = (timeZone) => {
    try {
      return currentTime.toLocaleTimeString("en-US", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
    } catch (e) {
      return "—";
    }
  };

  const timezones = [
    { city: "Dubai / UAE", tz: "GST (UTC+4)", tzName: "Asia/Dubai", diff: "-1.5 hrs from IST" },
    { city: "London / UK", tz: "GMT (UTC+0)", tzName: "Europe/London", diff: "-5.5 hrs from IST" },
    { city: "New York / USA", tz: "EST (UTC-5)", tzName: "America/New_York", diff: "-10.5 hrs from IST" },
    { city: "Singapore", tz: "SGT (UTC+8)", tzName: "Asia/Singapore", diff: "+2.5 hrs from IST" },
    { city: "India (HQ)", tz: "IST (UTC+5:30)", tzName: "Asia/Kolkata", diff: "Local Brokerage Time" }
  ];

  // Load agency NRI tours from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("square29_agency_nri_tours");
      if (saved) {
        setTours(JSON.parse(saved));
      } else {
        setTours([]);
      }
    } catch (e) {
      setTours([]);
    }
  }, []);

  const [newTour, setNewTour] = useState({
    buyerName: "",
    country: "UAE (Dubai, GST)",
    property: "",
    scheduledDate: "",
    platform: "Google Meet",
    budget: "",
    hostAgent: "Priya Patel (GCC & Dubai Desk)",
    notes: ""
  });

  const convertedValue = (inrAmount * rates[selectedCurrency]).toLocaleString("en-US", {
    maximumFractionDigits: 0
  });

  const handleCreateTour = (e) => {
    e.preventDefault();
    if (!newTour.buyerName || !newTour.property || !newTour.scheduledDate) {
      toast.error("Please fill in buyer name, property, and tour schedule.");
      return;
    }

    const created = {
      id: Date.now(),
      ...newTour,
      status: "CONFIRMED",
      meetUrl: `https://meet.google.com/new`
    };

    const updated = [created, ...tours];
    setTours(updated);
    try {
      localStorage.setItem("square29_agency_nri_tours", JSON.stringify(updated));
    } catch (e) {}

    setIsScheduleModalOpen(false);
    toast.success("NRI Virtual Tour scheduled and assigned to fleet broker!");
    setNewTour({
      buyerName: "",
      country: "UAE (Dubai, GST)",
      property: "",
      scheduledDate: "",
      platform: "Google Meet",
      budget: "",
      hostAgent: "Priya Patel (GCC & Dubai Desk)",
      notes: ""
    });
  };

  const handleDispatchWhatsAppInvite = (tour) => {
    const text = encodeURIComponent(
      `Hello ${tour.buyerName},\n\nYour agency live virtual site walk-through for "${tour.property}" is confirmed.\n\nDate & Time: ${tour.scheduledDate}\nHost Broker: ${tour.hostAgent}\nMeeting Room: ${tour.meetUrl}\n\nOur brokerage desk is excited to showcase this prime asset to you.`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
    toast.success("WhatsApp meeting itinerary opened!");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-xs font-semibold mb-3">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            Agency NRI & High-Net-Worth Advisory Desk
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Brokerage NRI Video Concierge Desk
          </h1>
          <p className="text-sm text-purple-200/80 leading-relaxed">
            Host live virtual video site tours and currency-hedged property presentations for overseas NRI buyers across Dubai, London, New York, and Singapore.
          </p>
        </div>
      </div>

      {/* World Timezone Clocks */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {timezones.map((tz, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-bold uppercase tracking-wider truncate">{tz.city}</span>
              <Clock className="w-3.5 h-3.5 text-purple-600 shrink-0" />
            </div>
            <div className="text-xl font-black font-mono text-slate-900">
              {formatTzTime(tz.tzName)}
            </div>
            <div className="text-[10px] text-slate-400 font-medium truncate">{tz.diff}</div>
          </div>
        ))}
      </div>

      {/* Currency Converter & Virtual Tour Schedule CTAs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Instant Multi-Currency Calculator */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Overseas FX Converter</h3>
              <p className="text-xs text-slate-500">Instant interbank parity for foreign buyers</p>
            </div>
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">INR Valuation (₹)</label>
              <input
                type="number"
                value={inrAmount}
                onChange={(e) => setInrAmount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                ≈ ₹{(inrAmount / 10000000).toFixed(2)} Crore
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Currency</label>
              <select
                value={selectedCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="USD">USD ($) - United States Dollar</option>
                <option value="AED">AED (AED) - UAE Dirham</option>
                <option value="GBP">GBP (£) - British Pound</option>
                <option value="EUR">EUR (€) - Euro</option>
                <option value="SGD">SGD (S$) - Singapore Dollar</option>
                <option value="CAD">CAD (C$) - Canadian Dollar</option>
                <option value="AUD">AUD (A$) - Australian Dollar</option>
              </select>
            </div>

            <div className="p-4 rounded-xl bg-purple-50 border border-purple-100 text-center">
              <span className="text-xs font-bold text-purple-700 uppercase tracking-wider block mb-1">
                Converted Foreign Value
              </span>
              <div className="text-2xl font-black text-purple-900">
                {currencySymbols[selectedCurrency]}{convertedValue}
              </div>
            </div>
          </div>
        </div>

        {/* Scheduled NRI Tours Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Scheduled NRI Virtual Tours</h3>
              <p className="text-xs text-slate-500">Live video inspections with prospective overseas buyers</p>
            </div>
            <button
              onClick={() => setIsScheduleModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Schedule Virtual Tour
            </button>
          </div>

          {tours.length === 0 ? (
            <div className="p-10 text-center space-y-2 bg-slate-50 rounded-xl">
              <Video className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="text-sm font-semibold text-slate-700">No NRI Video Tours Scheduled</div>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Schedule a virtual walk-through session for overseas buyers in Dubai, London, New York, or Singapore and assign a host broker from your fleet.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-x-auto">
              {tours.map((tour) => (
                <div key={tour.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{tour.buyerName}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200 font-bold">
                        {tour.country}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 font-medium">
                        Host: {tour.hostAgent}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-3">
                      <span>Listing: <strong className="text-slate-700">{tour.property}</strong></span>
                      <span>Date: <strong className="text-slate-700">{tour.scheduledDate}</strong></span>
                      {tour.budget && <span>Budget: <strong className="text-slate-700">{tour.budget}</strong></span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={tour.meetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Meet
                    </a>

                    <button
                      onClick={() => handleDispatchWhatsAppInvite(tour)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      WhatsApp Itinerary
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Schedule Virtual Tour Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900">Schedule NRI Virtual Site Tour</h3>
                <p className="text-xs text-slate-500">Configure virtual video meeting room and assign fleet host broker</p>
              </div>
              <button onClick={() => setIsScheduleModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateTour} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Buyer Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Sameer Al-Hashmi / Mr. Vikram Singhania"
                  value={newTour.buyerName}
                  onChange={(e) => setNewTour({ ...newTour, buyerName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Buyer Location / Timezone *</label>
                  <select
                    value={newTour.country}
                    onChange={(e) => setNewTour({ ...newTour, country: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="UAE (Dubai, GST)">UAE (Dubai, GST)</option>
                    <option value="UK (London, GMT)">UK (London, GMT)</option>
                    <option value="USA (New York, EST)">USA (New York, EST)</option>
                    <option value="Singapore (SGT)">Singapore (SGT)</option>
                    <option value="Australia (Sydney, AEDT)">Australia (Sydney, AEDT)</option>
                    <option value="Canada (Toronto, EST)">Canada (Toronto, EST)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Estimated Budget</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹4.5 Crore / $550k"
                    value={newTour.budget}
                    onChange={(e) => setNewTour({ ...newTour, budget: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Property / Project Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sea View 4BHK Sky Villa / Prestige Tech Park"
                  value={newTour.property}
                  onChange={(e) => setNewTour({ ...newTour, property: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Tour Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={newTour.scheduledDate}
                    onChange={(e) => setNewTour({ ...newTour, scheduledDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Assign Fleet Host Broker</label>
                  <select
                    value={newTour.hostAgent}
                    onChange={(e) => setNewTour({ ...newTour, hostAgent: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {fleetAgents.map((ag) => (
                      <option key={ag.id} value={ag.name}>{ag.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="w-1/2 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold transition shadow-xs"
                >
                  Confirm & Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

