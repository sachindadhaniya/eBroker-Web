"use client";

import React, { useState } from "react";
import { DollarSign, Calendar, CheckCircle2, Clock, FileText, Download, ArrowUpRight, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function BuilderClpPage() {
  const [milestones, setMilestones] = useState([
    { id: 1, milestone: "Booking Amount / Token", percentage: 10, status: "COMPLETED", due_trigger: "On Application Signing" },
    { id: 2, milestone: "Execution of Registered Agreement to Sale", percentage: 10, status: "COMPLETED", due_trigger: "Within 30 Days of Booking" },
    { id: 3, milestone: "Completion of Foundation & Plinth Work", percentage: 15, status: "COMPLETED", due_trigger: "On Plinth Stage Clearance" },
    { id: 4, milestone: "Casting of 5th Floor Slab", percentage: 10, status: "ACTIVE", due_trigger: "Structural Engineer Certificate" },
    { id: 5, milestone: "Casting of 10th Floor Slab", percentage: 10, status: "UPCOMING", due_trigger: "Structural Engineer Certificate" },
    { id: 6, milestone: "Completion of External Brickwork & Plaster", percentage: 15, status: "UPCOMING", due_trigger: "Masonry Stage Clearance" },
    { id: 7, milestone: "Internal Flooring, Plumbing & Electrical Conduiting", percentage: 15, status: "UPCOMING", due_trigger: "Interior Fitout Milestone" },
    { id: 8, milestone: "Grant of Occupancy Certificate (BCC / OC)", percentage: 10, status: "UPCOMING", due_trigger: "On Handover of Possession" },
    { id: 9, milestone: "Total Installment Allocation", percentage: 100, status: "TOTAL", due_trigger: "100% Construction Value" }
  ]);

  const [bookings, setBookings] = useState([]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            Financial Engineering & Sales Slips
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            CLP Installment Plans & Unit Bookings Desk
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Configure Construction Linked Payment (CLP) milestones, issue automated installment call notices, generate booking confirmation slips, and track buyer disbursement clearances.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Total Booked Gross Sales</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">₹0.00</div>
          <p className="text-xs text-slate-500 mt-1">Total contract value of sold units</p>
        </div>
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Collected Installments</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">₹0.00</div>
          <p className="text-xs text-slate-500 mt-1">Escrow receipts against completed slabs</p>
        </div>
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Current Milestone Demand</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">Stage 4 Active</div>
          <p className="text-xs text-slate-500 mt-1">5th floor slab casting call notices</p>
        </div>
      </div>

      {/* CLP Milestones Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Standard Construction Linked Plan (CLP) Schedule</h3>
            <p className="text-xs text-slate-500">Benchmark payment milestones synchronized with architect and civil engineer site certificates.</p>
          </div>
          <button 
            onClick={() => toast.success("CLP Milestone demand notices generated for active buyers!")}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white transition shadow-sm"
          >
            Issue Demand Notices
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b">
              <tr>
                <th className="py-3 px-4">Stage #</th>
                <th className="py-3 px-4">Construction Milestone</th>
                <th className="py-3 px-4">Payment Share</th>
                <th className="py-3 px-4">Trigger Condition</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {milestones.map((m) => (
                <tr key={m.id} className={m.status === "TOTAL" ? "bg-amber-50 font-bold" : ""}>
                  <td className="py-3 px-4 font-mono">{m.status === "TOTAL" ? "ALL" : `Stage ${m.id}`}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{m.milestone}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-800">{m.percentage}%</td>
                  <td className="py-3 px-4 text-slate-500">{m.due_trigger}</td>
                  <td className="py-3 px-4 text-right">
                    {m.status === "COMPLETED" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3" /> Certified
                      </span>
                    )}
                    {m.status === "ACTIVE" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                        <Clock className="w-3 h-3" /> In Progress
                      </span>
                    )}
                    {m.status === "UPCOMING" && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                        Pending Slabs
                      </span>
                    )}
                    {m.status === "TOTAL" && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 text-amber-900">
                        100% Target
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

