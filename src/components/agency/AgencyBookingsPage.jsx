"use client";
import React from "react";
import { Calendar, Users, Building, ShieldCheck } from "lucide-react";
import dynamic from "next/dynamic";

const AgentAppointmentBookings = dynamic(
  () => import("@/components/agent/AgentAppointmentBookings"),
  { ssr: false }
);

export default function AgencyBookingsPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-xs font-semibold mb-3">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            Agency Property Visit Calendar
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Client Appointments & Site Visits Desk
          </h1>
          <p className="text-sm text-purple-200/80 leading-relaxed">
            Manage buyer viewing appointments across your brokerage fleet, confirm upcoming property tours, and reassign appointments to available fleet agents.
          </p>
        </div>
      </div>

      {/* Appointment Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <AgentAppointmentBookings />
      </div>
    </div>
  );
}

