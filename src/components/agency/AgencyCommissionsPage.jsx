"use client";

import React, { useState } from "react";
import { DollarSign, ArrowUpRight, CheckCircle2, Clock, Download, FileText } from "lucide-react";
import toast from "react-hot-toast";

export default function AgencyCommissionsPage() {
  const [commissions, setCommissions] = useState([]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Commission Split Desk</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Settlements & Payouts
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track internal agent commission splits and external B2B co-broking transaction payouts.
          </p>
        </div>

        <button
          onClick={() => toast.success("Commission ledger exported to Excel/CSV!")}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-sm transition"
        >
          <Download className="w-3.5 h-3.5" /> Export Split Ledger
        </button>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Total Closed Volume</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">₹0.00</div>
          <p className="text-xs text-slate-500 mt-1">Deals concluded by agency fleet</p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Earned Agency Brokerage</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">₹0.00</div>
          <p className="text-xs text-slate-500 mt-1">Net brokerage received after split</p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Pending Agent Payouts</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">₹0.00</div>
          <p className="text-xs text-slate-500 mt-1">Cleared transactions awaiting disbursement</p>
        </div>
      </div>

      {commissions.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Commission Records Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            When properties listed by your fleet agents or co-broked via MLS close, deal settlement vouchers and commission splits will be recorded here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b">
              <tr>
                <th className="py-3 px-4">Deal Reference</th>
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4">Deal Value</th>
                <th className="py-3 px-4">Agency Cut</th>
                <th className="py-3 px-4">Agent Payout</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {commissions.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-mono font-bold">{c.ref}</td>
                  <td className="py-3 px-4">{c.property}</td>
                  <td className="py-3 px-4 font-bold">{c.value}</td>
                  <td className="py-3 px-4 text-emerald-600 font-bold">{c.agency_cut}</td>
                  <td className="py-3 px-4 text-purple-700 font-bold">{c.agent_payout}</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Settled</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

