import api from '@/api/axiosMiddleware';
import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiEye, FiPhoneCall, FiMessageCircle, FiUsers } from 'react-icons/fi';

export default function ListingPerformanceCard({ property }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!property?.id) return;
    let isMounted = true;
    setAnalytics(null);
    setLoading(true);
    api.get('/v1/property-insights/' + property.id + '/analytics')
      .then(({ data }) => data)
      .then((json) => {
        if (!isMounted || !json) return;
        setAnalytics(json);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [property?.id]);

  const summary = analytics?.summary;
  const chartData = analytics?.chart_data;

  const trendData = chartData?.slice(-14).map((day) => day.views) ?? [];
  const maxVal = Math.max(...trendData, 1);
  const unavailable = loading ? 'Loading…' : '—';
  const totalViews = summary?.total_views ?? unavailable;
  const inquiries = summary?.total_inquiries ?? unavailable;
  const whatsappClicks = summary?.whatsapp_clicks ?? unavailable;
  const callReveals = summary?.call_reveals ?? unavailable;

  return (
    <div className="rounded-2xl border border-border bg-card text-card-foreground p-5 shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <FiTrendingUp className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Listing Insights & Conversion</h4>
            <p className="text-[11px] text-muted-foreground">Recorded listing activity</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
          Lifetime
        </span>
      </div>

      {/* High-Level Metric Tiles */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-muted/50 border border-border p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
            <FiEye className="h-3.5 w-3.5" />
            <span>Total Views</span>
          </div>
          <span className="mt-1 block text-lg font-bold text-foreground">
            {totalViews}
          </span>
        </div>

        <div className="rounded-xl bg-muted/50 border border-border p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
            <FiUsers className="h-3.5 w-3.5" />
            <span>Inquiries</span>
          </div>
          <span className="mt-1 block text-lg font-bold text-foreground">{inquiries}</span>
        </div>

        <div className="rounded-xl bg-muted/50 border border-border p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
            <FiMessageCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>WhatsApp Leads</span>
          </div>
          <span className="mt-1 block text-lg font-bold text-emerald-600 dark:text-emerald-400">{whatsappClicks}</span>
        </div>

        <div className="rounded-xl bg-muted/50 border border-border p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
            <FiPhoneCall className="h-3.5 w-3.5 text-primary" />
            <span>Call Leads</span>
          </div>
          <span className="mt-1 block text-lg font-bold text-primary">{callReveals}</span>
        </div>
      </div>

      {trendData.length > 0 && (
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>Daily Visitor Impressions</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400"></span>
        </div>

        <div className="flex items-end gap-1.5 h-24 pt-4 px-2 bg-muted/40 border border-border rounded-xl">
          {trendData.map((val, idx) => {
            const heightPct = Math.round((val / maxVal) * 100);
            return (
              <div key={idx} className="flex-1 flex flex-col items-center group relative">
                {/* Tooltip */}
                <div className="absolute -top-7 hidden group-hover:block bg-popover text-popover-foreground border border-border text-[9px] font-semibold py-0.5 px-1.5 rounded-lg shadow">
                  {val} views
                </div>
                <div
                  style={{ height: `${heightPct}%` }}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 rounded-t transition-all cursor-pointer"
                />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground mt-1 px-1">
          <span>14 days ago</span>
          <span>Today</span>
        </div>
      </div>
      )}
    </div>
  );
}
