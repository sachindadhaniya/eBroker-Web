"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  Mail, 
  Layers, 
  ShieldCheck, 
  MoreVertical, 
  Building, 
  Inbox,
  Filter,
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";
import { v1Get } from "@/api/portalApi";

export default function AgencyFleetPage() {
  const [search, setSearch] = useState("");
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const data = await v1Get("agency/agents");
      const list = Array.isArray(data) ? data : data?.data || [];
      setAgents(list);
    } catch (err) {
      console.warn("Could not load agency agents", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAgents = agents.filter(
    (a) =>
      a.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.email?.toLowerCase().includes(search.toLowerCase()) ||
      a.branch?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Fleet Agents Roster</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
              {agents.length} Licensed Agents
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage licensed real estate agents operating under your corporate agency quota and brand.
          </p>
        </div>

        <Link
          href="/agency/invite"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition"
        >
          <UserPlus className="w-3.5 h-3.5" /> Invite Fleet Agent
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agent by name, email, branch..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm"
          />
        </div>
      </div>

      {/* Agents Table or Empty State */}
      {filteredAgents.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <div className="p-3 bg-purple-50 text-purple-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Fleet Agents Added Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Expand your brokerage by onboarding licensed agents. They will be able to publish properties from your pooled agency quota and receive routed leads.
          </p>
          <Link
            href="/agency/invite"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 rounded-lg shadow-sm hover:bg-purple-700 transition"
          >
            <UserPlus className="w-3.5 h-3.5" /> Invite First Agent
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b">
                <tr>
                  <th className="py-3 px-4">Agent Name</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Branch Office</th>
                  <th className="py-3 px-4">Commission Tier</th>
                  <th className="py-3 px-4">Active Listings</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAgents.map((agent) => (
                  <tr key={agent.membership_id || agent.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-semibold text-slate-900">{agent.name}</td>
                    <td className="py-3 px-4 text-slate-600">{agent.mobile || agent.phone || agent.email}</td>
                    <td className="py-3 px-4 text-slate-600">{agent.branch || "Headquarters"}</td>
                    <td className="py-3 px-4 font-medium text-purple-700">{agent.role || agent.split_tier || "AGENT"}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{agent.properties_count ?? agent.listings_count ?? 0}</td>
                    <td className="py-3 px-4 text-right">
                      <button 
                        onClick={() => toast.success(`Agent ${agent.name} is in good standing`)}
                        className="text-slate-400 hover:text-slate-700 p-1"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

