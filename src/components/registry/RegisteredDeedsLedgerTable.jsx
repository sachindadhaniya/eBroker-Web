import React, { useState, useEffect } from 'react';

export default function RegisteredDeedsLedgerTable({ city = 'Ahmedabad', locality = '', society = '', projectId = null }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    total_recorded_deeds: 0,
    avg_registered_rate: 0,
    avg_asking_rate: 0,
    market_variance_pct: 0,
    transactions: [],
  });

  useEffect(() => {
    loadDeeds();
  }, [city, locality, society, projectId]);

  const loadDeeds = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ city });
      if (locality) params.append('locality', locality);
      if (society) params.append('society', society);
      if (projectId) params.append('project_id', projectId);

      const res = await fetch(`/api/v1/registry/deeds?${params.toString()}`);
      const json = await res.json();
      if (!json.error) {
        setData(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 my-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🏛️</span>
            <h3 className="text-lg font-bold text-white">Government Registered Sale Deeds Ledger</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real sub-registrar registered transaction records compared against current asking rates.
          </p>
        </div>
        
        {/* Metric Badges */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-[10px] uppercase text-slate-400 font-semibold block">Avg. Registry Rate</span>
            <span className="text-sm font-bold text-emerald-400">
              ₹{Math.round(data.avg_registered_rate).toLocaleString('en-IN')} / sq.ft
            </span>
          </div>

          {data.avg_asking_rate > 0 && (
            <div className="px-3.5 py-1.5 bg-slate-800/80 rounded-xl border border-slate-700">
              <span className="text-[10px] uppercase text-slate-400 font-semibold block">Market Asking Spread</span>
              <span className={`text-sm font-bold ${data.market_variance_pct >= 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {data.market_variance_pct >= 0 ? `+${data.market_variance_pct}% Asking Premium` : `${data.market_variance_pct}% Discount`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto">
        {loading ? (
          <div className="text-center py-10 text-slate-400 text-sm">Fetching verified registry records...</div>
        ) : data.transactions.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-sm">
            No registered sale deed transactions found for the specified criteria.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-medium bg-slate-800/20">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Project / Society</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Carpet Area</th>
                <th className="py-3 px-3">Registered Amount</th>
                <th className="py-3 px-3">Registry Rate</th>
                <th className="py-3 px-3">Asking Rate</th>
                <th className="py-3 px-3 text-right">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data.transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-3 text-slate-300 font-mono">
                    {new Date(tx.registration_date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                  </td>
                  <td className="py-3 px-3 font-semibold text-white">
                    {tx.society_name || 'Standard Locality Plot'}
                    {tx.deed_doc_number && (
                      <span className="block text-[10px] font-normal text-slate-500 font-mono">
                        Doc: {tx.deed_doc_number}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-300">{tx.unit_bhk}</td>
                  <td className="py-3 px-3 text-slate-300">{tx.carpet_area_sqft} sq.ft</td>
                  <td className="py-3 px-3 text-emerald-400 font-bold">
                    {formatCurrency(tx.registered_sale_amount)}
                  </td>
                  <td className="py-3 px-3 text-slate-200 font-mono">
                    ₹{Math.round(tx.registered_rate_per_sqft).toLocaleString('en-IN')} / sq.ft
                  </td>
                  <td className="py-3 px-3 text-slate-300 font-mono">
                    {tx.current_asking_rate_per_sqft ? `₹${Math.round(tx.current_asking_rate_per_sqft).toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tx.variance_pct ? (
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.variance_pct > 15
                          ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                          : tx.variance_pct >= 0
                          ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20'
                          : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                      }`}>
                        {tx.variance_pct > 0 ? `+${tx.variance_pct}%` : `${tx.variance_pct}%`}
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between items-center">
        <span>Verified from Revenue Department IGR & Sub-Registrar Index-II Records</span>
        <span>Updated Bi-Weekly</span>
      </div>
    </div>
  );
}
