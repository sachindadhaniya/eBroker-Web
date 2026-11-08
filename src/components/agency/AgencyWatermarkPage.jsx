"use client";
import React from "react";
import { ShieldCheck, Image as ImageIcon, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";

const AgentWatermarkSettings = dynamic(
  () => import("@/components/agent/AgentWatermarkSettings"),
  { ssr: false }
);

export default function AgencyWatermarkPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Brokerage Asset Protection
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Brokerage Watermark Protection Settings
          </h1>
          <p className="text-sm text-purple-200/80 leading-relaxed">
            Protect your brokerage listings from unauthorized reproduction. Upload your official agency logo, set opacity, and automatically apply it across all fleet property listings.
          </p>
        </div>
      </div>

      {/* Watermark Config Form */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <AgentWatermarkSettings />
      </div>
    </div>
  );
}

