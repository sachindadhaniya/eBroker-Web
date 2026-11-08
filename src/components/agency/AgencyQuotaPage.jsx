"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PieChart, Sparkles, Layers, Zap, CheckCircle2, ArrowUpRight, HelpCircle } from "lucide-react";

export default function AgencyQuotaPage() {
  const [quota] = useState({
    total: 50,
    used: 0,
    remaining: 50,
    plan_name: "Agency Starter Enterprise Tier",
    renewal_date: "30 Days Remaining",
    featured_credits: 5,
    top_search_boosts: 10
  });

  const percentUsed = Math.round((quota.used / Math.max(1, quota.total)) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pooled Listing Quota</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
              {quota.remaining} Available Slots
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Enterprise pool shared across all licensed agents in your brokerage fleet.
          </p>
        </div>

        <Link
          href="/subscription-plan"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition"
        >
          <Zap className="w-3.5 h-3.5" /> Top-Up / Upgrade Plan
        </Link>
      </div>

      {/* Main Quota Status Card */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <h3 className="font-bold text-base text-slate-900">{quota.plan_name}</h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">Validity: {quota.renewal_date}</p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-xs text-slate-400 font-medium">Total Capacity</div>
              <div className="text-2xl font-extrabold text-slate-900">{quota.total}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400 font-medium">Used Slots</div>
              <div className="text-2xl font-extrabold text-purple-700">{quota.used}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400 font-medium">Available Pool</div>
              <div className="text-2xl font-extrabold text-emerald-600">{quota.remaining}</div>
            </div>
          </div>
        </div>

        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-purple-600 to-indigo-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${percentUsed}%` }}
          />
        </div>
      </div>

      {/* Additional Quotas Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Featured Listing Credits</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{quota.featured_credits} Credits</div>
          <p className="text-xs text-slate-500 mt-1">Homepage & priority banner placement</p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Search Boost Duration</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{quota.top_search_boosts} Boosts</div>
          <p className="text-xs text-slate-500 mt-1">Top-of-search results placement</p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Fleet Member Seats</span>
          <div className="text-2xl font-extrabold text-purple-700 mt-1">Unlimited</div>
          <p className="text-xs text-slate-500 mt-1">Invite agents without per-seat charges</p>
        </div>
      </div>
    </div>
  );
}

