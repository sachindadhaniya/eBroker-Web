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
      <div className="bg-gradient-to-r from-primary via-primary/90 to-indigo-600 rounded-2xl p-6 md:p-8 text-primary-foreground shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold mb-3">
            <Building2 className="w-3.5 h-3.5 text-amber-300" />
            Agency Central Inventory
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Fleet Shared Properties & Listings
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Centralized inventory across all fleet agents utilizing your agency pooled listing quota. Activate, feature, edit, or archive properties with one click.
          </p>
        </div>
        <div className="mt-4 relative z-10">
          <Link
            href="/agency/add-property"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-white text-primary hover:bg-white/90 shadow-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <PlusCircle className="w-4 h-4" /> Post Fleet Property
          </Link>
        </div>
      </div>

      {/* Full Working Properties Management Table */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
        <AgentProperties />
      </div>
    </div>
  );
}
