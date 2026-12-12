'use client';

import React, { useState, useEffect, useCallback } from 'react';
import api from '@/api/axiosMiddleware';

const TABS = [
  { id: 'metro', label: '🚇 Metro & Transit', emptyText: 'No metro or rapid transit stations found nearby.' },
  { id: 'hospitals', label: '🏥 Hospitals & Care', emptyText: 'No hospitals or clinics found nearby.' },
  { id: 'schools', label: '🏫 Schools & Education', emptyText: 'No schools or educational institutes found nearby.' },
  { id: 'it_parks', label: '🏢 IT Parks & Hubs', emptyText: 'No IT parks or business hubs found nearby.' },
];

const parseCoord = (value, min, max) => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max || num === 0) return null;
  return num;
};

/**
 * NeighborhoodCommuteCard - Live transit/commute scorecards from /api/v1/property/commute-matrix.
 */
const NeighborhoodCommuteCard = ({
  city = '',
  locality = '',
  latitude = null,
  longitude = null,
}) => {
  const [commuteData, setCommuteData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState('metro');

  const lat = parseCoord(latitude, -90, 90);
  const lng = parseCoord(longitude, -180, 180);
  const hasValidCoords = lat !== null && lng !== null;

  const fetchCommuteMatrix = useCallback(async () => {
    if (!hasValidCoords) {
      setCommuteData(null);
      setErrorMsg('');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.get('v1/property/commute-matrix', {
        params: { lat, lng, radius: 5 },
      });

      if (res.data?.success && res.data?.data?.matrix) {
        setCommuteData(res.data.data);
      } else {
        setCommuteData(null);
        setErrorMsg(res.data?.message || 'Commute data is currently unavailable for this location.');
      }
    } catch (err) {
      setCommuteData(null);
      setErrorMsg(
        err?.response?.data?.message ||
        'Unable to load neighborhood commute data right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [hasValidCoords, lat, lng]);

  useEffect(() => {
    fetchCommuteMatrix();
  }, [fetchCommuteMatrix]);

  if (loading && !commuteData) {
    return (
      <div className="bg-card rounded-2xl p-5 border border-border shadow-card animate-pulse my-4">
        <div className="h-5 bg-muted rounded w-1/3 mb-4" />
        <div className="h-12 bg-muted rounded mb-3" />
        <div className="h-20 bg-muted rounded" />
      </div>
    );
  }

  const locationLabel = [locality, city].filter(Boolean).join(', ');

  if (!hasValidCoords || errorMsg || !commuteData) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border shadow-card my-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-muted text-muted-foreground flex items-center justify-center font-black text-lg shrink-0">
              🧭
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">
                Neighborhood Commute &amp; Infrastructure
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {!hasValidCoords
                  ? 'Commute data is unavailable because exact location coordinates are not provided for this property.'
                  : errorMsg || 'Commute data is currently unavailable.'}
              </p>
            </div>
          </div>
          {hasValidCoords && (
            <button
              type="button"
              onClick={fetchCommuteMatrix}
              disabled={loading}
              className="self-start sm:self-center px-4 py-2 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition disabled:opacity-50"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  const matrix = commuteData.matrix || {};
  const summary = commuteData.summary || {};
  const activeItems = Array.isArray(matrix[activeTab]) ? matrix[activeTab] : [];
  const activeTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  const summaryBadges = [
    { label: 'Closest Metro', item: summary.closest_metro, accent: 'text-emerald-300' },
    { label: 'Closest Hospital', item: summary.closest_hospital, accent: 'text-teal-300' },
    { label: 'Closest School', item: summary.closest_school, accent: 'text-cyan-300' },
  ].filter((b) => b.item);

  return (
    <div className="bg-card rounded-2xl shadow-card border border-border overflow-hidden my-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 px-6 py-5 text-white">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-lg shadow-md shrink-0">
              🧭
            </div>
            <div>
              <h3 className="font-bold text-base md:text-lg text-white flex flex-wrap items-center gap-2">
                Neighborhood Commute &amp; Infrastructure
                <span className="text-[10px] bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full font-medium border border-emerald-400/30">
                  {commuteData.radius_km || 5} km Radius
                </span>
              </h3>
              <p className="text-xs text-emerald-200 mt-0.5">
                Nearby transit, healthcare, schools &amp; business hubs
                {locationLabel ? (
                  <>
                    {' '}for <span className="font-semibold text-white">{locationLabel}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          {summaryBadges.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {summaryBadges.map((badge) => (
                <div
                  key={badge.label}
                  className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-center"
                >
                  <div className={`text-[10px] font-medium ${badge.accent}`}>{badge.label}</div>
                  <div className="text-xs font-bold text-white">
                    {badge.item.travel_time_mins} mins ({badge.item.distance_km} km)
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-muted/40 border-b border-border px-6 flex gap-2 overflow-x-auto no-scrollbar">
        {TABS.map((tab) => {
          const count = Array.isArray(matrix[tab.id]) ? matrix[tab.id].length : 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeTab === tab.id
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-card shadow-soft-xs'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.id
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content Body */}
      <div className="p-6">
        {activeItems.length === 0 ? (
          <div className="p-6 text-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
            {activeTabMeta.emptyText}
          </div>
        ) : (
          <div className="space-y-3">
            {activeItems.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-background border border-border hover:border-emerald-500/40 transition gap-3"
              >
                <div>
                  <h5 className="font-bold text-foreground text-sm">{item.name}</h5>
                  {item.category && (
                    <p className="text-xs text-muted-foreground capitalize">{item.category}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 self-end sm:self-center">
                  <span className="text-xs font-semibold px-2.5 py-1 bg-card border border-border rounded-lg text-foreground">
                    📍 {item.distance_km} km
                  </span>
                  <span className="text-xs font-bold px-2.5 py-1 bg-emerald-600 text-white rounded-lg">
                    🚗 {item.travel_time_mins} mins
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NeighborhoodCommuteCard;
