"use client";

import React, { useState } from "react";
import { Users, UserPlus, Search, ShieldCheck, DollarSign, Handshake, CheckCircle2, MoreVertical } from "lucide-react";
import toast from "react-hot-toast";

export default function BuilderPartnersPage() {
  const [search, setSearch] = useState("");
  const [partners, setPartners] = useState([]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <Handshake className="w-3.5 h-3.5 text-amber-400" />
            B2B Channel Distribution
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Channel Partner (CP) Network & Broker Desk
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Manage authorized channel partner brokerages, register buyer mandate locks to avoid brokerage conflict, and track tier-based payout structures (2.0% - 3.5%) across your projects.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search broker firm, contact, RERA..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm"
          />
        </div>

        <button
          onClick={() => toast.success("Invite link generated for Channel Partner network!")}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition"
        >
          <UserPlus className="w-3.5 h-3.5" /> Onboard Channel Partner
        </button>
      </div>

      {partners.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
          <div className="p-3 bg-amber-50 text-amber-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Channel Partners Onboarded Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Authorize local brokerages and top-tier real estate consultants to market your projects. Their client visit registrations and broker payouts will be tracked here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b">
              <tr>
                <th className="py-3 px-4">CP Agency Name</th>
                <th className="py-3 px-4">RERA Number</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Commission Slab</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {partners.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{p.name}</td>
                  <td className="py-3 px-4 font-mono">{p.rera}</td>
                  <td className="py-3 px-4">{p.contact}</td>
                  <td className="py-3 px-4 text-amber-700 font-bold">{p.slab}</td>
                  <td className="py-3 px-4 text-right"><MoreVertical className="w-4 h-4 text-slate-400" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

