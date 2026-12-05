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
      <div className="bg-gradient-to-r from-primary via-primary/90 to-indigo-600 rounded-2xl p-6 md:p-8 text-primary-foreground shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            Brokerage Asset Protection
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Brokerage Watermark Protection Settings
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Protect your brokerage listings from unauthorized reproduction. Upload your official agency logo, set opacity, and automatically apply it across all fleet property listings.
          </p>
        </div>
      </div>

      {/* Watermark Config Form */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
        <AgentWatermarkSettings />
      </div>
    </div>
  );
}

