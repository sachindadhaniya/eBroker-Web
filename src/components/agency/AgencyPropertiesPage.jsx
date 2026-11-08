"use client";
import React from "react";
import { Layers, PlusCircle, Building2, ShieldCheck } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";

const AgentProperties = dynamic(
  () => import("@/components/agent/AgentProperties"),
  { ssr: false }
);

export default function AgencyPropertiesPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-xs font-semibold mb-3">
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            Agency Central Inventory
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Fleet Shared Properties & Listings
          </h1>
          <p className="text-sm text-purple-200/80 leading-relaxed">
            Centralized inventory across all fleet agents utilizing your agency pooled listing quota. Activate, feature, edit, or archive properties with one click.
          </p>
        </div>
        <div className="mt-4 relative z-10">
          <Link
            href="/agency/add-property"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-md transition"
          >
            <PlusCircle className="w-4 h-4" /> Post Fleet Property
          </Link>
        </div>
      </div>

      {/* Full Working Properties Management Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <AgentProperties />
      </div>
    </div>
  );
}
