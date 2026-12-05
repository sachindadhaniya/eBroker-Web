"use client";

import React from "react";
import { Camera, Sparkles, Play } from "lucide-react";
import dynamic from "next/dynamic";

const AgentStories = dynamic(
  () => import("@/components/agent/AgentStories"),
  { ssr: false }
);

export default function BuilderStoriesPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <Camera className="w-3.5 h-3.5 text-pink-400" />
            Project Visual Walkthroughs
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Developer Stories & Project Showcases
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Publish 24-hour visual video teasers, drone footage of construction progress, sample flat walkthroughs, and new tower launch announcements directly on Square29.
          </p>
        </div>
      </div>

      <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
        <AgentStories />
      </div>
    </div>
  );
}

