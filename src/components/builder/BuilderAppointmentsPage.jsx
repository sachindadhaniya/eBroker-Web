"use client";

import React from "react";
import { Calendar, Users, Building, ShieldCheck } from "lucide-react";
import dynamic from "next/dynamic";

const AgentAppointmentBookings = dynamic(
  () => import("@/components/agent/AgentAppointmentBookings"),
  { ssr: false }
);

export default function BuilderAppointmentsPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            Project Site Visits & Sales Lounge Visits
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Site Visit Bookings & Security Gate Passes
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Manage prospective buyer and investor site tour schedules, issue QR-coded gate passes for sample flat viewing, and assign dedicated relationship managers.
          </p>
        </div>
      </div>

      <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
        <AgentAppointmentBookings />
      </div>
    </div>
  );
}

