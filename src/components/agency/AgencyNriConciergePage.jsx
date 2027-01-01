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
import { portalGet, portalPost } from "@/api/portalApi";

export default function AgencyNriConciergePage() {
  const [inrAmount, setInrAmount] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("");
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [tours, setTours] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fleetAgents = [];

  const [rates, setRates] = useState({});
  const [currencyMeta, setCurrencyMeta] = useState({});
  const [ratesLoading, setRatesLoading] = useState(true);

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

  // Load live currency rates and scheduled NRI video tours
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const ratesData = await portalGet("nri/currency-rates");
        if (mounted && ratesData) {
          const list = ratesData.currencies || ratesData.data?.currencies || (Array.isArray(ratesData) ? ratesData : null);
          const mapped = {};
          const meta = {};
          if (Array.isArray(list)) {
            list.forEach((c) => {
              if (c.code && c.rate_to_inr > 0) {
                mapped[c.code] = 1.0 / Number(c.rate_to_inr);
                meta[c.code] = {
                  name: c.name || c.currency_name || c.code,
                  symbol: c.symbol || `${c.code} `,
                };
              }
            });
          } else if (typeof ratesData === "object") {
            Object.entries(ratesData).forEach(([code, val]) => {
              if (typeof val === "number" && val > 0) {
                mapped[code] = val;
                meta[code] = { name: code, symbol: `${code} ` };
              }
            });
          }
          setRates(mapped);
          setCurrencyMeta(meta);
          const firstCode = Object.keys(mapped)[0] || "";
          setSelectedCurrency((prev) => (prev && mapped[prev] ? prev : firstCode));
        }
      } catch (e) {
        if (mounted) {
          setRates({});
          setCurrencyMeta({});
        }
      } finally {
        if (mounted) setRatesLoading(false);
      }

      try {
        const visitList = await portalGet("nri/video-visits");
        const list = Array.isArray(visitList) ? visitList : (visitList?.data || []);
        if (mounted) setTours(list);
      } catch (e) {
        if (mounted) setTours([]);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const [newTour, setNewTour] = useState({
    buyerName: "",
    country: "UAE (Dubai, GST)",
    property: "",
    scheduledDate: "",
    platform: "Google Meet",
    budget: "",
    hostAgent: "",
    notes: ""
  });

  const activeRate = rates[selectedCurrency];
  const convertedValue = activeRate
    ? (inrAmount * activeRate).toLocaleString("en-US", { maximumFractionDigits: 0 })
    : "—";

  const handleCreateTour = async (e) => {
    e.preventDefault();
    if (!newTour.buyerName || !newTour.property || !newTour.scheduledDate) {
      toast.error("Please fill in buyer name, property, and tour schedule.");
      return;
    }

    try {
      const created = await portalPost("nri/schedule-video-visit", {
        buyer_name: newTour.buyerName,
        country: newTour.country,
        property_title: newTour.property,
        scheduled_at: newTour.scheduledDate,
        platform: newTour.platform,
        budget: newTour.budget,
        host_agent: newTour.hostAgent,
        notes: newTour.notes,
      });

      if (!created) {
        toast.error("Unable to schedule NRI tour. Please try again.");
        return;
      }

      setTours((prev) => [created, ...prev]);
      setIsScheduleModalOpen(false);
      toast.success("NRI Virtual Tour scheduled and assigned to fleet broker!");
      setNewTour({
        buyerName: "",
        country: "UAE (Dubai, GST)",
        property: "",
        scheduledDate: "",
        platform: "Google Meet",
        budget: "",
        hostAgent: "",
        notes: ""
      });
    } catch (err) {
      toast.error(err?.message || "Failed to schedule NRI tour.");
    }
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
      <div className="bg-gradient-to-r from-primary via-primary/90 to-indigo-600 rounded-2xl p-6 md:p-8 text-primary-foreground shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold mb-3">
            <Globe className="w-3.5 h-3.5 text-cyan-300" />
            Agency NRI & High-Net-Worth Advisory Desk
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Brokerage NRI Video Concierge Desk
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Host live virtual video site tours and currency-hedged property presentations for overseas NRI buyers across Dubai, London, New York, and Singapore.
          </p>
        </div>
      </div>

      {/* World Timezone Clocks */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {timezones.map((tz, idx) => (
          <div key={idx} className="bg-card rounded-2xl p-4 border border-border shadow-card space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-bold uppercase tracking-wider truncate">{tz.city}</span>
              <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
            </div>
            <div className="text-xl font-black font-mono text-foreground">
              {formatTzTime(tz.tzName)}
            </div>
            <div className="text-[10px] text-muted-foreground font-medium truncate">{tz.diff}</div>
          </div>
        ))}
      </div>

      {/* Currency Converter & Virtual Tour Schedule CTAs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Instant Multi-Currency Calculator */}
        <div className="lg:col-span-1 bg-card rounded-2xl border border-border p-6 shadow-card space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-foreground">Overseas FX Converter</h3>
              <p className="text-xs text-muted-foreground">Instant interbank parity for foreign buyers</p>
            </div>
            <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-foreground block mb-1">INR Valuation (₹)</label>
              <input
                type="number"
                value={inrAmount}
                onChange={(e) => setInrAmount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-semibold border border-input bg-background text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="text-[11px] text-muted-foreground mt-1 block">
                ≈ ₹{(inrAmount / 10000000).toFixed(2)} Crore
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-foreground block mb-1">Target Currency</label>
              <select
                value={selectedCurrency}
                disabled={ratesLoading || Object.keys(rates).length === 0}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold border border-input rounded-xl bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                {ratesLoading ? (
                  <option value="">Loading currencies...</option>
                ) : Object.keys(rates).length === 0 ? (
                  <option value="">No currencies available</option>
                ) : (
                  Object.keys(rates).map((code) => {
                    const info = currencyMeta[code] || {};
                    const label = info.name && info.name !== code ? `${code} - ${info.name}` : code;
                    return (
                      <option key={code} value={code}>
                        {label}
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-center">
              <span className="text-xs font-bold text-primary uppercase tracking-wider block mb-1">
                Converted Foreign Value
              </span>
              <div className="text-2xl font-black text-foreground">
                {selectedCurrency && rates[selectedCurrency]
                  ? `${currencyMeta[selectedCurrency]?.symbol || `${selectedCurrency} `}${convertedValue}`
                  : "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Scheduled NRI Tours Table */}
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-foreground">Scheduled NRI Virtual Tours</h3>
              <p className="text-xs text-muted-foreground">Live video inspections with prospective overseas buyers</p>
            </div>
            <button
              onClick={() => setIsScheduleModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="w-4 h-4" />
              Schedule Virtual Tour
            </button>
          </div>

          {tours.length === 0 ? (
            <div className="p-10 text-center space-y-2 bg-muted rounded-xl">
              <Video className="w-8 h-8 text-muted-foreground/50 mx-auto" />
              <div className="text-sm font-semibold text-foreground">No NRI Video Tours Scheduled</div>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Schedule a virtual walk-through session for overseas buyers in Dubai, London, New York, or Singapore and assign a host broker from your fleet.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border overflow-x-auto">
              {tours.map((tour) => (
                <div key={tour.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-foreground">{tour.buyerName}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 font-bold">
                        {tour.country}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">
                        Host: {tour.hostAgent}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-3 flex-wrap">
                      <span>Listing: <strong className="text-foreground">{tour.property}</strong></span>
                      <span>Date: <strong className="text-foreground">{tour.scheduledDate}</strong></span>
                      {tour.budget && <span>Budget: <strong className="text-foreground">{tour.budget}</strong></span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={tour.meetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Meet
                    </a>

                    <button
                      onClick={() => handleDispatchWhatsAppInvite(tour)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl max-w-lg w-full p-6 shadow-card border border-border space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">Schedule NRI Virtual Site Tour</h3>
                <p className="text-xs text-muted-foreground">Configure virtual video meeting room and assign fleet host broker</p>
              </div>
              <button
                onClick={() => setIsScheduleModalOpen(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold p-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTour} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-foreground block mb-1">Buyer Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Sameer Al-Hashmi / Mr. Vikram Singhania"
                  value={newTour.buyerName}
                  onChange={(e) => setNewTour({ ...newTour, buyerName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-input bg-background text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">Buyer Location / Timezone *</label>
                  <select
                    value={newTour.country}
                    onChange={(e) => setNewTour({ ...newTour, country: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-input rounded-xl bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                  <label className="text-xs font-bold text-foreground block mb-1">Estimated Budget</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹4.5 Crore / $550k"
                    value={newTour.budget}
                    onChange={(e) => setNewTour({ ...newTour, budget: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-input bg-background text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground block mb-1">Property / Project Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sea View 4BHK Sky Villa / Prestige Tech Park"
                  value={newTour.property}
                  onChange={(e) => setNewTour({ ...newTour, property: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-input bg-background text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">Tour Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={newTour.scheduledDate}
                    onChange={(e) => setNewTour({ ...newTour, scheduledDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-input bg-background text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">Assign Fleet Host Broker</label>
                  <select
                    value={newTour.hostAgent}
                    onChange={(e) => setNewTour({ ...newTour, hostAgent: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-input rounded-xl bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                  className="w-1/2 py-2.5 rounded-xl border border-border text-foreground text-xs font-bold hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

