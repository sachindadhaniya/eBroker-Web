"use client";

import React from "react";
import { Clock, Building2, CheckCircle2 } from "lucide-react";
import dynamic from "next/dynamic";

const ConstructionTimeline = dynamic(
  () => import("./ConstructionTimeline"),
  { ssr: false }
);

export default function BuilderTimelinePage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Engineering & Civil Milestones
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Construction Milestones & Site Progress
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Record certified civil engineering stage updates, foundation pourings, and slab casting milestones. Automatically notify buyers and trigger CLP installment demand notices.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <ConstructionTimeline projectId={1} />
      </div>
    </div>
  );
}

