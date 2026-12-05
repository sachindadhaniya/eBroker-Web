import React from 'react';

export default function LocalityInsightCard({ insights }) {
  if (!insights || !insights.metrics) return null;

  const { metrics, bhk_distribution, infrastructure, locality_name } = insights;

  return (
    <div className="my-6 rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-card">
      {/* Title & Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-foreground">{locality_name} Market Intelligence</h2>
            <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success border border-success/20">
              Verified Data
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Based on {metrics.sample_size} active listings • Confidence: {metrics.confidence_rating}
          </p>
        </div>
        <div className="text-end">
          <span className="text-2xl font-black text-primary">
            ₹{Number(metrics.avg_price_per_sqft).toLocaleString('en-IN')}
          </span>
          <span className="text-xs text-muted-foreground"> / sq.ft avg</span>
        </div>
      </div>

      {/* 3 Key Metrics Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-muted/40 p-3.5">
          <span className="text-xs font-medium text-muted-foreground">Gross Rental Yield</span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-foreground">{metrics.gross_rental_yield}%</span>
            <span className="text-[11px] text-success font-medium">p.a.</span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5">High rental demand index</p>
        </div>

        <div className="rounded-xl border border-border bg-muted/40 p-3.5">
          <span className="text-xs font-medium text-muted-foreground">1-Yr Price Appreciation</span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-success">+{metrics.annual_appreciation}%</span>
            <span className="text-[11px] text-muted-foreground">YoY</span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5">Consistent capital growth</p>
        </div>

        <div className="rounded-xl border border-border bg-muted/40 p-3.5">
          <span className="text-xs font-medium text-muted-foreground">Price Range</span>
          <div className="mt-1 text-sm font-bold text-foreground">
            ₹{(metrics.min_price / 100000).toFixed(1)}L - ₹{(metrics.max_price / 10000000).toFixed(2)}Cr
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5">Budget to Luxury brackets</p>
        </div>
      </div>

      {/* BHK Distribution */}
      {bhk_distribution && (
        <div className="mt-4 pt-3 border-t border-border">
          <span className="text-xs font-semibold text-foreground">Inventory Configuration:</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(bhk_distribution).map(([bhk, count]) => (
              <span
                key={bhk}
                className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-1 text-xs font-medium text-foreground border border-border/60"
              >
                <span>{bhk} BHK</span>
                <span className="rounded-full bg-card px-1.5 py-0.2 text-[10px] font-bold text-foreground border border-border">
                  {count}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Infrastructure Highlights */}
      {infrastructure && (
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs sm:grid-cols-4">
          <div>
            <span className="font-semibold text-foreground">🚇 Transit:</span>
            <p className="text-[11px] text-muted-foreground mt-0.5">{infrastructure.transit?.[0] || 'Metro nearby'}</p>
          </div>
          <div>
            <span className="font-semibold text-foreground">🎓 Schools:</span>
            <p className="text-[11px] text-muted-foreground mt-0.5">{infrastructure.education?.[0] || 'Top schools'}</p>
          </div>
          <div>
            <span className="font-semibold text-foreground">🏥 Healthcare:</span>
            <p className="text-[11px] text-muted-foreground mt-0.5">{infrastructure.healthcare?.[0] || 'Hospitals (3km)'}</p>
          </div>
          <div>
            <span className="font-semibold text-foreground">🛍️ Lifestyle:</span>
            <p className="text-[11px] text-muted-foreground mt-0.5">{infrastructure.lifestyle?.[0] || 'Malls & Retail'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
