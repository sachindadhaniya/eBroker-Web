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
      <div className="bg-gradient-to-r from-primary via-primary/90 to-indigo-600 rounded-2xl p-6 md:p-8 text-primary-foreground shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold mb-3">
            <Calendar className="w-3.5 h-3.5 text-amber-300" />
            Agency Property Visit Calendar
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Client Appointments & Site Visits Desk
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Manage buyer viewing appointments across your brokerage fleet, confirm upcoming property tours, and reassign appointments to available fleet agents.
          </p>
        </div>
      </div>

      {/* Appointment Table */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-card">
        <AgentAppointmentBookings />
      </div>
    </div>
  );
}

