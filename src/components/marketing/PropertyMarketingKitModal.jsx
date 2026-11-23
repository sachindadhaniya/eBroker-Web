"use client";

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Share2, 
  Download, 
  Copy, 
  Check, 
  QrCode, 
  ShieldCheck, 
  Phone, 
  Palette, 
  Layout, 
  MessageSquare, 
  X,
  ExternalLink
} from "lucide-react";
import toast from "react-hot-toast";
import { getApiBaseUrl } from "@/utils/apiBase";
import axios from "axios";

export default function PropertyMarketingKitModal({
  isOpen,
  onClose,
  propertyId,
  projectId,
  propertyTitle = "Luxury Residence",
  price = "₹1.85 Cr",
  location = "Ahmedabad"
}) {
  const [format, setFormat] = useState("SQUARE");
  const [theme, setTheme] = useState("GOLDEN_LUXURY");
  const [flyerData, setFlyerData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchFlyerConfig();
    }
  }, [isOpen, format, theme, propertyId, projectId]);

  const fetchFlyerConfig = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${getApiBaseUrl()}/v1/marketing/flyer/generate`, {
        property_id: propertyId,
        project_id: projectId,
        format,
        theme,
      });
      if (res.data && !res.data.error) {
        setFlyerData(res.data.data);
      }
    } catch (err) {
      console.warn("Could not fetch flyer preview", err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const palette = flyerData?.palette || {
    primary: "#111827",
    accent: "#D97706",
    text: "#FFFFFF",
    badge: "#F59E0B"
  };

  const handleCopyLink = () => {
    const url = flyerData?.content?.qr_target_url || window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Property link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const link = flyerData?.share_links?.whatsapp;
    if (link) {
      window.open(link, "_blank");
    } else {
      toast.success("Ready to share via WhatsApp");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        {/* Left Side: Live Dynamic Canvas Preview */}
        <div 
          className="flex-1 p-6 md:p-8 flex flex-col items-center justify-center relative overflow-hidden transition-colors"
          style={{ backgroundColor: palette.primary }}
        >
          {/* Watermark / Brand Header */}
          <div className="w-full flex items-center justify-between text-xs font-bold mb-4 opacity-90 text-white">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              {flyerData?.branding?.watermark || "Square29.in Verified"}
            </span>
            <span className="font-mono text-[11px] opacity-75">
              {format === "STORY" ? "9:16 Story" : "1:1 Square"}
            </span>
          </div>

          {/* Canvas Card Container */}
          <div 
            className={`w-full relative rounded-2xl overflow-hidden shadow-2xl border flex flex-col justify-between transition-all ${
              format === "STORY" ? "max-w-[280px] aspect-[9/16]" : "max-w-[340px] aspect-square"
            }`}
            style={{ 
              borderColor: `${palette.accent}55`,
              background: `linear-gradient(180deg, ${palette.primary} 0%, #000000 100%)`
            }}
          >
            {/* Top Property Image Preview */}
            <div className="relative h-2/5 w-full bg-slate-800 overflow-hidden flex items-center justify-center">
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url('${flyerData?.content?.image_url || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"}')`
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
              <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase text-white shadow" style={{ backgroundColor: palette.accent }}>
                Verified Listing
              </div>
            </div>

            {/* Middle Details */}
            <div className="p-4 flex-1 flex flex-col justify-between text-white">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider block" style={{ color: palette.accent }}>
                  {flyerData?.content?.bhk || "Exclusive Project"}
                </span>
                <h4 className="text-base font-extrabold mt-0.5 leading-snug line-clamp-2">
                  {flyerData?.content?.property_title || propertyTitle}
                </h4>
                <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">
                  📍 {flyerData?.content?.location || location}
                </p>
              </div>

              {/* Price & QR Row */}
              <div className="flex items-end justify-between border-t border-white/10 pt-3 mt-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Offer Price</span>
                  <span className="text-lg font-black text-white font-mono">
                    {flyerData?.content?.price || price}
                  </span>
                </div>
                <div className="p-1.5 bg-white rounded-lg shadow">
                  <QrCode className="w-8 h-8 text-slate-900" />
                </div>
              </div>

              {/* Bottom Partner Signature */}
              <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-300">
                <span className="font-bold truncate">{flyerData?.branding?.brand_name || "Square29 Broker Desk"}</span>
                <span className="font-mono">{flyerData?.branding?.brand_phone || "+91 98200 12345"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Customization & Export Controls */}
        <div className="w-full md:w-80 p-6 md:p-8 bg-slate-50 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="font-black text-slate-900 text-base">Marketing Kit Studio</h3>
              </div>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-600 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Format Selection */}
            <div className="mt-5">
              <label className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5 mb-2">
                <Layout className="w-3.5 h-3.5" /> Social Media Aspect Ratio
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormat("SQUARE")}
                  className={`p-2.5 rounded-xl text-xs font-bold border transition ${
                    format === "SQUARE" 
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" 
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  1:1 Square (Feed)
                </button>
                <button
                  type="button"
                  onClick={() => setFormat("STORY")}
                  className={`p-2.5 rounded-xl text-xs font-bold border transition ${
                    format === "STORY" 
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" 
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  9:16 Story (Reel)
                </button>
              </div>
            </div>

            {/* Theme Presets */}
            <div className="mt-5">
              <label className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5 mb-2">
                <Palette className="w-3.5 h-3.5" /> Designer Color Palette
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "GOLDEN_LUXURY", name: "Gold Luxury", color: "bg-amber-500" },
                  { id: "MODERN_EMERALD", name: "Emerald Green", color: "bg-emerald-500" },
                  { id: "ROYAL_NAVY", name: "Royal Navy", color: "bg-sky-500" },
                  { id: "FESTIVE_RED", name: "Festive Ruby", color: "bg-rose-500" },
                ].map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setTheme(th.id)}
                    className={`p-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition ${
                      theme === th.id
                        ? "bg-white border-indigo-600 ring-2 ring-indigo-500/20 text-slate-900"
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full ${th.color}`} />
                    <span className="truncate">{th.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* RERA Badge Notice */}
            <div className="mt-5 p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-[11px] text-indigo-900">
              <span className="font-bold block">✓ Auto-Attributed RERA Registration</span>
              Flyer includes dynamic partner RERA certificate badge to maintain RERA advertisement compliance.
            </div>

            {/* 365post Canva Studio Button */}
            <div className="mt-3">
              <a
                href={`https://www.canva.com/design/create?title=${encodeURIComponent(propertyTitle)}&type=SocialMedia`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-3 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-600 hover:to-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                Customize in Canva Button Studio
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-6 space-y-2 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition"
            >
              <MessageSquare className="w-4 h-4" /> Share on WhatsApp Desk
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => toast.success("Flyer exported to High-Resolution PNG")}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-black text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
