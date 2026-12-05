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
      <div className="bg-gradient-to-r from-primary via-primary/90 to-indigo-600 rounded-2xl p-6 md:p-8 text-primary-foreground shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold mb-3">
            <Camera className="w-3.5 h-3.5 text-pink-300" />
            Brokerage Visual Marketing
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Brokerage Stories & Mandate Showcases
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Publish 24-hour visual video teasers, sold announcements, and luxury walkthroughs to engage prospective buyers directly on the Square29 marketplace.
          </p>
        </div>
      </div>

      {/* Stories Component */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
        <AgentStories />
      </div>
    </div>
  );
}

