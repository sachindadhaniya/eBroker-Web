"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PieChart, Sparkles, Layers, Zap, CheckCircle2, ArrowUpRight, HelpCircle, Loader2 } from "lucide-react";
import { v1Get } from "@/api/portalApi";

export default function AgencyQuotaPage() {
  const [quota, setQuota] = useState({
    total: 0,
    used: 0,
    remaining: 0,
    plan_name: "Brokerage Plan",
    renewal_date: "Active",
    featured_credits: 0,
    top_search_boosts: 0,
    team_seats_used: 0,
    team_seats_total: 0,
    is_active: false
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await v1Get("agency/quota");
        const data = res?.data || res;
        if (mounted && data) {
          setQuota({
            total: Number(data.total_pooled_listings || 0),
            used: Number(data.used_pooled_listings || 0),
            remaining: Number(data.remaining_quota !== undefined ? data.remaining_quota : 0),
            plan_name: data.package_name || "Standard Brokerage",
            renewal_date: data.subscription_expires_at ? new Date(data.subscription_expires_at).toLocaleDateString() : "Active Subscription",
            featured_credits: Number(data.featured_credits || 0),
            top_search_boosts: Number(data.top_search_boosts || 0),
            team_seats_used: Number(data.team_seats_used || 0),
            team_seats_total: Number(data.team_seats_total || 0),
            is_active: Boolean(data.is_active)
          });
        }
      } catch (err) {
        if (mounted) {
          setLoadError(err?.message || "Unable to load agency quota.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const percentUsed = quota.total > 0 ? Math.round((quota.used / quota.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {loadError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {loadError}
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Pooled Listing Quota</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              {loading ? "Loading..." : `${quota.remaining} Available Slots`}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Enterprise pool shared across all licensed agents in your brokerage fleet.
          </p>
        </div>

        <Link
          href="/subscription-plan"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Zap className="w-3.5 h-3.5" /> Top-Up / Upgrade Plan
        </Link>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center items-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Main Quota Status Card */}
          <div className="p-6 bg-card rounded-2xl border border-border shadow-card space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-base text-foreground">{quota.plan_name}</h3>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Validity: {quota.renewal_date}</p>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground font-medium">Total Capacity</div>
                  <div className="text-2xl font-extrabold text-foreground">{quota.total}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground font-medium">Used Slots</div>
                  <div className="text-2xl font-extrabold text-primary">{quota.used}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground font-medium">Available Pool</div>
                  <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{quota.remaining}</div>
                </div>
              </div>
            </div>

            <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
              <div
                className="bg-primary h-full rounded-full transition-all duration-500"
                style={{ width: `${percentUsed}%` }}
              />
            </div>
          </div>

          {/* Additional Quotas Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
              <span className="text-xs font-bold uppercase text-muted-foreground">Featured Listing Credits</span>
              <div className="text-2xl font-extrabold text-foreground mt-1">{quota.featured_credits} Credits</div>
              <p className="text-xs text-muted-foreground mt-1">Homepage & priority banner placement</p>
            </div>

            <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
              <span className="text-xs font-bold uppercase text-muted-foreground">Search Boost Duration</span>
              <div className="text-2xl font-extrabold text-foreground mt-1">{quota.top_search_boosts} Boosts</div>
              <p className="text-xs text-muted-foreground mt-1">Top-of-search results placement</p>
            </div>

            <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
              <span className="text-xs font-bold uppercase text-muted-foreground">Fleet Member Seats</span>
              <div className="text-2xl font-extrabold text-primary mt-1">
                {quota.team_seats_total > 0 ? `${quota.team_seats_used} / ${quota.team_seats_total} Active` : `${quota.team_seats_used} Active`}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Active licensed agents enrolled in brokerage</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
