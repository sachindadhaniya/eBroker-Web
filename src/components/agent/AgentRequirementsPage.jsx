"use client";

import React from "react";
import { Handshake, Target, Users } from "lucide-react";
import BuyerRequirementBoardCard from "@/components/exchange/BuyerRequirementBoardCard";

export default function AgentRequirementsPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold mb-3">
            <Target className="w-3.5 h-3.5 text-blue-400" />
            Buyer Mandate Reverse-Auction & Co-Broking Exchange
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Buyer Requirements Board & Co-Broking MLS
          </h1>
          <p className="text-sm text-blue-200/80 leading-relaxed">
            Directly pitch your verified property listings to active buyer purchase mandates. Discover co-broking opportunities across licensed network brokerages with split-commission guarantees.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <BuyerRequirementBoardCard />
      </div>
    </div>
  );
}
