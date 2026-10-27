import React from 'react';

export default function LocalityInsightCard({ insights }) {
  if (!insights || !insights.metrics) return null;

  const { metrics, bhk_distribution, infrastructure, locality_name } = insights;

  return (
    <div className="my-6 rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-6 shadow-sm">
      {/* Title & Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900">{locality_name} Market Intelligence</h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
              Verified Data
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Based on {metrics.sample_size} active listings • Confidence: {metrics.confidence_rating}
          </p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black text-indigo-600">
            ₹{Number(metrics.avg_price_per_sqft).toLocaleString('en-IN')}
          </span>
          <span className="text-xs text-gray-500"> / sq.ft avg</span>
        </div>
      </div>

      {/* 3 Key Metrics Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-3.5 shadow-2xs">
          <span className="text-xs font-medium text-gray-500">Gross Rental Yield</span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-gray-900">{metrics.gross_rental_yield}%</span>
            <span className="text-[11px] text-emerald-600 font-medium">p.a.</span>
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">High rental demand index</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-3.5 shadow-2xs">
          <span className="text-xs font-medium text-gray-500">1-Yr Price Appreciation</span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-emerald-600">+{metrics.annual_appreciation}%</span>
            <span className="text-[11px] text-gray-400">YoY</span>
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">Consistent capital growth</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-3.5 shadow-2xs">
          <span className="text-xs font-medium text-gray-500">Price Range</span>
          <div className="mt-1 text-sm font-bold text-gray-900">
            ₹{(metrics.min_price / 100000).toFixed(1)}L - ₹{(metrics.max_price / 10000000).toFixed(2)}Cr
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">Budget to Luxury brackets</p>
        </div>
      </div>

      {/* BHK Distribution */}
      {bhk_distribution && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <span className="text-xs font-semibold text-gray-700">Inventory Configuration:</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(bhk_distribution).map(([bhk, count]) => (
              <span
                key={bhk}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
              >
                <span>{bhk} BHK</span>
                <span className="rounded-full bg-white px-1.5 py-0.2 text-[10px] font-bold text-gray-800 shadow-2xs">
                  {count}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Infrastructure Highlights */}
      {infrastructure && (
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 text-xs sm:grid-cols-4">
          <div>
            <span className="font-semibold text-gray-800">🚇 Transit:</span>
            <p className="text-[11px] text-gray-600 mt-0.5">{infrastructure.transit?.[0] || 'Metro nearby'}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-800">🎓 Schools:</span>
            <p className="text-[11px] text-gray-600 mt-0.5">{infrastructure.education?.[0] || 'Top schools'}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-800">🏥 Healthcare:</span>
            <p className="text-[11px] text-gray-600 mt-0.5">{infrastructure.healthcare?.[0] || 'Hospitals (3km)'}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-800">🛍️ Lifestyle:</span>
            <p className="text-[11px] text-gray-600 mt-0.5">{infrastructure.lifestyle?.[0] || 'Malls & Retail'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
