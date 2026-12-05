"use client";

import React, { useState, useEffect } from "react";
import { Users, UserPlus, ShieldCheck, Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
import { v1Get } from "@/api/portalApi";

const BuilderTeamManagement = dynamic(
  () => import("./BuilderTeamManagement"),
  { ssr: false }
);

export default function BuilderTeamPage() {
  const [builderId, setBuilderId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBuilderContext();
  }, []);

  const fetchBuilderContext = async () => {
    setLoading(true);
    try {
      const profile = await v1Get("builders/profile");
      if (profile?.id) {
        setBuilderId(profile.id);
      }
    } catch (err) {
      console.warn("Could not load builder profile context", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            Internal Sales Operations & Access Control
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Sales Team Roster & Staff Access Control
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Manage site managers, CRM telecallers, and booking desk officers. Control role permissions for price negotiation, discount overrides, and token receipts.
          </p>
        </div>
      </div>

      <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin text-amber-600 dark:text-amber-400 mb-2" />
            <p className="text-xs">Loading sales staff team roster...</p>
          </div>
        ) : (
          <BuilderTeamManagement builderId={builderId} />
        )}
      </div>
    </div>
  );
}

