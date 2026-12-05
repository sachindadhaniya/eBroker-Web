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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Fleet Agents Roster</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              {agents.length} Licensed Agents
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Manage licensed real estate agents operating under your corporate agency quota and brand.
          </p>
        </div>

        <Link
          href="/agency/invite"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <UserPlus className="w-3.5 h-3.5" /> Invite Fleet Agent
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agent by name, email, branch..."
            className="w-full ps-9 pe-4 py-2 text-xs bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-sm"
          />
        </div>
      </div>

      {/* Agents Table or Empty State */}
      {filteredAgents.length === 0 ? (
        <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-3">
          <div className="p-3 bg-primary/10 text-primary w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-foreground">No Fleet Agents Added Yet</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Expand your brokerage by onboarding licensed agents. They will be able to publish properties from your pooled agency quota and receive routed leads.
          </p>
          <Link
            href="/agency/invite"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary rounded-xl shadow-sm hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserPlus className="w-3.5 h-3.5" /> Invite First Agent
          </Link>
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-muted text-muted-foreground uppercase font-semibold border-b border-border">
                <tr>
                  <th className="py-3 px-4">Agent Name</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Branch Office</th>
                  <th className="py-3 px-4">Commission Tier</th>
                  <th className="py-3 px-4">Active Listings</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAgents.map((agent) => (
                  <tr key={agent.membership_id || agent.id} className="hover:bg-muted/60 transition-colors">
                    <td className="py-3 px-4 font-semibold text-foreground">{agent.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{agent.mobile || agent.phone || agent.email}</td>
                    <td className="py-3 px-4 text-muted-foreground">{agent.branch || "Headquarters"}</td>
                    <td className="py-3 px-4 font-medium text-primary">{agent.role || agent.split_tier || "AGENT"}</td>
                    <td className="py-3 px-4 font-bold text-foreground">{agent.properties_count ?? agent.listings_count ?? 0}</td>
                    <td className="py-3 px-4 text-end">
                      <button 
                        onClick={() => toast.success(`Agent ${agent.name} is in good standing`)}
                        className="text-muted-foreground hover:text-foreground p-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

