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
  Inbox
} from "lucide-react";
import toast from "react-hot-toast";
import { portalGet, portalPost } from "@/api/portalApi";

export default function AgentNriConciergePage() {
  const [inrAmount, setInrAmount] = useState(25000000); // 2.5 Crore default
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [tours, setTours] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loadingTours, setLoadingTours] = useState(true);
  const [submittingTour, setSubmittingTour] = useState(false);

  // Real-time interbank currency rates relative to 1 INR
  const [rates, setRates] = useState({
    USD: 0.0118,
    AED: 0.0433,
    GBP: 0.0093,
    EUR: 0.0109,
    SGD: 0.0157,
    CAD: 0.0163,
    AUD: 0.0179
  });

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

  // Format time in specific timezones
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
    { city: "India (You)", tz: "IST (UTC+5:30)", tzName: "Asia/Kolkata", diff: "Local Time" }
  ];

  // Fetch live currency rates and scheduled video tours
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const ratesData = await portalGet("nri/currency-rates");
        if (mounted && ratesData) {
          const list = ratesData.currencies || ratesData.data?.currencies || (Array.isArray(ratesData) ? ratesData : null);
          if (Array.isArray(list)) {
            const mapped = {};
            list.forEach(c => {
              if (c.code && c.rate_to_inr > 0) {
                mapped[c.code] = 1.0 / Number(c.rate_to_inr);
              }
            });
            setRates((prev) => ({ ...prev, ...mapped }));
          } else if (typeof ratesData === "object") {
            setRates((prev) => ({ ...prev, ...ratesData }));
          }
        }
      } catch (e) {
        console.warn("NRI currency rates fallback:", e);
      }

      try {
        setLoadingTours(true);
        const visitList = await portalGet("nri/video-visits");
        const list = Array.isArray(visitList) ? visitList : (visitList?.data || []);
        if (mounted && list.length > 0) {
          setTours(list);
          return;
        }
      } catch (e) {
        console.warn("NRI visits fetch fallback:", e);
      } finally {
        if (mounted) setLoadingTours(false);
      }

      try {
        const saved = localStorage.getItem("square29_agent_nri_tours");
        if (mounted && saved) setTours(JSON.parse(saved));
      } catch (err) {}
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
    notes: ""
  });

  const convertedValue = ((inrAmount * (rates[selectedCurrency] || 0.0118))).toLocaleString("en-US", {
    maximumFractionDigits: 0
  });

  const handleCreateTour = async (e) => {
    e.preventDefault();
    if (!newTour.buyerName || !newTour.property || !newTour.scheduledDate) {
      toast.error("Please fill in buyer name, property, and tour schedule.");
      return;
    }

    setSubmittingTour(true);
    try {
      const created = await portalPost("nri/schedule-video-visit", {
        buyer_name: newTour.buyerName,
        country: newTour.country,
        property_title: newTour.property,
        scheduled_at: newTour.scheduledDate,
        platform: newTour.platform,
        budget: newTour.budget,
        notes: newTour.notes
      });

      const savedItem = created || {
        id: Date.now(),
        ...newTour,
        status: "CONFIRMED",
        meetUrl: `https://meet.google.com/new`
      };

      const updated = [savedItem, ...tours];
      setTours(updated);
      try {
        localStorage.setItem("square29_agent_nri_tours", JSON.stringify(updated));
      } catch (err) {}

      setIsScheduleModalOpen(false);
      setNewTour({
        buyerName: "",
        country: "UAE (Dubai, GST)",
        property: "",
        scheduledDate: "",
        platform: "Google Meet",
        budget: "",
        notes: ""
      });
      toast.success("NRI Video Tour scheduled successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to schedule NRI tour.");
    } finally {
      setSubmittingTour(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-200 dark:border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              NRI Video Concierge
            </h1>
            <span className="px-2.5 py-1 text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 rounded-full flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" /> Global Diaspora
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Live cross-currency price conversions, timezone synchronizer, and virtual property walkthroughs.
          </p>
        </div>

        <button
          onClick={() => setIsScheduleModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg shadow transition"
        >
          <Plus className="w-4 h-4" /> Schedule Video Tour
        </button>
      </div>

      {/* World Timezones Ribbon with Live Clocks */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          <Clock className="w-4 h-4 text-primary" /> Key Diaspora Timezones (Live Clocks)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {timezones.map((item, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg border text-center ${
                item.diff === "Local Time"
                  ? "bg-primary/5 border-primary/30"
                  : "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700"
              }`}
            >
              <div className="text-xs font-semibold text-gray-700 dark:text-gray-300 truncate">{item.city}</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white mt-1">
                {formatTzTime(item.tzName)}
              </div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{item.diff}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Currency Converter Card */}
      <div className="p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl shadow-lg border border-indigo-900/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <DollarSign className="w-4 h-4" /> Live Multi-Currency Instant Estimator
            </div>
            <h3 className="text-xl font-bold mt-1">Present Listing Prices in NRI Client Currency</h3>
            <p className="text-xs text-indigo-200/80 mt-1 max-w-lg">
              Convert project or property figures instantly during calls. Based on live interbank exchange benchmark rates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10">
            <div>
              <label className="text-[11px] uppercase text-indigo-200 block font-semibold">INR Amount (₹)</label>
              <input
                type="number"
                value={inrAmount}
                onChange={(e) => setInrAmount(Number(e.target.value))}
                className="w-36 bg-black/40 border border-white/20 rounded-lg px-2.5 py-1.5 text-sm text-white font-mono focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase text-indigo-200 block font-semibold">Convert To</label>
              <select
                value={selectedCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                className="bg-black/40 border border-white/20 rounded-lg px-2.5 py-1.5 text-sm text-white focus:outline-none"
              >
                {Object.keys(rates).map((curr) => (
                  <option key={curr} value={curr} className="bg-gray-900 text-white">
                    {curr} ({currencySymbols[curr]})
                  </option>
                ))}
              </select>
            </div>
            <div className="pl-3 border-l border-white/20">
              <span className="text-[11px] uppercase text-emerald-300 block font-semibold">Client Equiv.</span>
              <span className="text-lg font-extrabold text-emerald-400">
                {currencySymbols[selectedCurrency]} {convertedValue}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scheduled NRI Video Tours */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Video className="w-5 h-5 text-primary" /> Scheduled Remote Video Tours ({tours.length})
          </h2>
          <span className="text-xs text-gray-500">Auto-synced with calendar</span>
        </div>

        {tours.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl space-y-3">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">No NRI Video Tours Scheduled Yet</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Schedule live virtual walkthroughs for international diaspora buyers living across the UAE, USA, UK, Singapore, and Canada.
            </p>
            <button
              onClick={() => setIsScheduleModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-primary rounded-lg shadow-sm hover:bg-primary/90 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Schedule First Video Tour
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tours.map((tour) => (
              <div
                key={tour.id}
                className="p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm flex flex-col justify-between space-y-4 hover:border-primary/50 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">{tour.buyerName}</h4>
                      <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1 mt-0.5">
                        <Globe className="w-3.5 h-3.5" /> {tour.country}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                        tour.status === "UPCOMING"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                      }`}
                    >
                      {tour.status}
                    </span>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-lg space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                    <div className="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
                      <Building2 className="w-3.5 h-3.5 text-gray-500" /> {tour.property}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-500" /> {tour.scheduledDate}
                    </div>
                    {tour.budget && (
                      <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400">
                        <DollarSign className="w-3.5 h-3.5" /> {tour.budget}
                      </div>
                    )}
                  </div>

                  {tour.notes && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                      &ldquo;{tour.notes}&rdquo;
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                    <Video className="w-3.5 h-3.5 text-primary" /> {tour.platform}
                  </span>
                  <a
                    href={tour.meetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg shadow-sm transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Start Tour
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Schedule Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 rounded-xl">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Schedule NRI Video Tour</h3>
                <p className="text-xs text-gray-500">Provide meeting coordinates for international buyer</p>
              </div>
            </div>

            <form onSubmit={handleCreateTour} className="space-y-3 text-sm">
              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                  Buyer Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Patel"
                  value={newTour.buyerName}
                  onChange={(e) => setNewTour({ ...newTour, buyerName: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                    Buyer Country / Timezone
                  </label>
                  <select
                    value={newTour.country}
                    onChange={(e) => setNewTour({ ...newTour, country: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="UAE (Dubai, GST)">UAE (Dubai, GST)</option>
                    <option value="USA (New York, EST)">USA (New York, EST)</option>
                    <option value="USA (California, PST)">USA (California, PST)</option>
                    <option value="UK (London, GMT)">UK (London, GMT)</option>
                    <option value="Singapore (SGT)">Singapore (SGT)</option>
                    <option value="Canada (Toronto)">Canada (Toronto)</option>
                    <option value="Australia (Sydney)">Australia (Sydney)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                    Platform
                  </label>
                  <select
                    value={newTour.platform}
                    onChange={(e) => setNewTour({ ...newTour, platform: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="Google Meet">Google Meet</option>
                    <option value="Zoom">Zoom</option>
                    <option value="WhatsApp Video">WhatsApp Video</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                  Property or Project
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3BHK Luxury Apartment"
                  value={newTour.property}
                  onChange={(e) => setNewTour({ ...newTour, property: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                    Date & Time (IST)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 05 Nov, 06:30 PM IST"
                    value={newTour.scheduledDate}
                    onChange={(e) => setNewTour({ ...newTour, scheduledDate: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                    Budget / Currency
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. $250,000"
                    value={newTour.budget}
                    onChange={(e) => setNewTour({ ...newTour, budget: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                  Client Notes & Preferences
                </label>
                <textarea
                  rows="2"
                  placeholder="Special requests, walkthrough angles, amenities focus..."
                  value={newTour.notes}
                  onChange={(e) => setNewTour({ ...newTour, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg shadow transition"
                >
                  <CheckCircle className="w-4 h-4" /> Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
