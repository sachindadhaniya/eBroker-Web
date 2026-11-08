"use client";
import React from "react";
import { Sparkles, Camera, Play } from "lucide-react";
import dynamic from "next/dynamic";

const AgentStories = dynamic(
  () => import("@/components/agent/AgentStories"),
  { ssr: false }
);

export default function AgencyStoriesPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-xs font-semibold mb-3">
            <Camera className="w-3.5 h-3.5 text-pink-400" />
            Brokerage Visual Marketing
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Brokerage Stories & Mandate Showcases
          </h1>
          <p className="text-sm text-purple-200/80 leading-relaxed">
            Publish 24-hour visual video teasers, sold announcements, and luxury walkthroughs to engage prospective buyers directly on the Square29 marketplace.
          </p>
        </div>
      </div>

      {/* Stories Component */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <AgentStories />
      </div>
    </div>
  );
}

