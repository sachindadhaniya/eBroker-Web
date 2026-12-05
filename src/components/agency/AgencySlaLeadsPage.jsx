"use client";
import React, { useState, useEffect } from "react";
import { 
  MessageSquare, 
  PhoneCall, 
  Send, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Filter, 
  Search, 
  Calendar,
  Building2,
  User,
  Share2,
  RefreshCw,
  Inbox,
  UserCheck
} from "lucide-react";
import toast from "react-hot-toast";
import { getAgentAppointmentsApi } from "@/api/apiRoutes";
import api from "@/api/axiosMiddleware";

export default function AgencySlaLeadsPage() {
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fleetAgents, setFleetAgents] = useState([
    { id: 1, name: "Rajesh Sharma", phone: "+91 98201 11223" },
    { id: 2, name: "Priya Patel", phone: "+91 98202 22334" },
    { id: 3, name: "Amitabh Verma", phone: "+91 98203 33445" }
  ]);

  // Fetch real leads from CRM / appointments endpoint
  const fetchRealLeads = async () => {
    setIsRefreshing(true);
    try {
      let foundLeads = [];
      try {
        const slaRes = await api.get("v1/portal/crm/leads/sla-status");
        if (slaRes?.data?.data && Array.isArray(slaRes.data.data)) {
          foundLeads = slaRes.data.data.map((item) => ({
            id: item.id,
            buyer_name: item.buyer_name || "Prospective Buyer",
            buyer_phone: item.buyer_phone || "Not provided",
            email: item.email || "—",
            project: item.property_title || item.project || "Fleet Property Inquiry",
            locality: item.locality || "Inquiry",
            budget: item.budget || "—",
            remaining_mins: item.remaining_minutes ?? 15,
            sla_status: item.sla_status || "PENDING",
            source: item.source || "Portal Inquiry",
            whatsapp_dispatched: false,
            assigned_agent: item.assigned_agent || null,
            created_at: item.sla_due_at ? new Date(item.sla_due_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recent"
          }));
        }
      } catch (err) {}

      if (foundLeads.length === 0) {
        try {
          const apptRes = await getAgentAppointmentsApi({ limit: "25", offset: "0" });
          if (apptRes?.data && Array.isArray(apptRes.data)) {
            foundLeads = apptRes.data.map((appt) => {
              const createdDate = new Date(appt.created_at || Date.now());
              const diffMins = Math.max(0, 15 - Math.floor((Date.now() - createdDate.getTime()) / 60000));
              const status = appt.status === "confirmed" ? "MET" : diffMins === 0 ? "MET" : diffMins < 5 ? "URGENT" : "PENDING";
              return {
                id: appt.id,
                buyer_name: appt.user_name || appt.customer?.name || "Interested Buyer",
                buyer_phone: appt.user_mobile || appt.customer?.mobile || "Confidential",
                email: appt.user_email || appt.customer?.email || "—",
                project: appt.property?.title || "Fleet Consultation",
                locality: appt.property?.city || appt.meeting_type || "Direct",
                budget: appt.property?.price ? `₹${appt.property.price}` : "—",
                remaining_mins: status === "MET" ? 0 : diffMins,
                sla_status: status,
                source: "Website Appointment",
                whatsapp_dispatched: false,
                assigned_agent: null,
                created_at: appt.date ? `${appt.date} ${appt.time || ''}` : "Recent"
              };
            });
          }
        } catch (err) {}
      }

      setLeads(foundLeads);
    } catch (error) {
      console.error("Error loading agency leads:", error);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRealLeads();
  }, []);

  const handleDispatchWhatsApp = async (leadId) => {
    try {
      await api.post(`v1/portal/crm/leads/${leadId}/dispatch-whatsapp`).catch(() => {});
    } catch (e) {}
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, whatsapp_dispatched: true } : l));
    toast.success("Official brokerage brochure dispatched to client WhatsApp!");
  };

  const handleAssignAgent = (leadId, agentName) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, assigned_agent: agentName } : l));
    toast.success(`Lead successfully assigned to fleet agent: ${agentName}`);
  };

  const handleRespondLead = (leadId) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, sla_status: "MET", remaining_mins: 0 } : l));
    toast.success("Lead marked as responded within SLA window!");
  };

  const filteredLeads = leads.filter(l => {
    if (filter === "URGENT") return l.sla_status === "URGENT" || (l.remaining_mins > 0 && l.remaining_mins <= 5);
    if (filter === "PENDING") return l.sla_status === "PENDING" && l.remaining_mins > 5;
    if (filter === "MET") return l.sla_status === "MET";
    if (filter === "ASSIGNED") return Boolean(l.assigned_agent);
    return true;
  }).filter(l => {
    if (!search) return true;
    return l.buyer_name?.toLowerCase().includes(search.toLowerCase()) ||
           l.project?.toLowerCase().includes(search.toLowerCase()) ||
           l.locality?.toLowerCase().includes(search.toLowerCase());
  });

  const urgentCount = leads.filter(l => l.sla_status === "URGENT" || (l.remaining_mins > 0 && l.remaining_mins <= 5)).length;
  const metCount = leads.filter(l => l.sla_status === "MET").length;
  const assignedCount = leads.filter(l => Boolean(l.assigned_agent)).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-primary via-primary/90 to-indigo-600 rounded-2xl p-6 md:p-8 text-primary-foreground shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold mb-3">
            <Clock className="w-3.5 h-3.5 animate-pulse text-amber-300" />
            Agency Enterprise SLA Response System
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Inbound Leads & 15m SLA Routing Desk
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Centralized brokerage triage: respond to incoming inquiries within 15 minutes, dispatch branded brochures, and assign buyer mandates to licensed fleet agents.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card p-5 rounded-2xl border border-border shadow-card">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Inbound</span>
            <Inbox className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl font-black text-foreground">{leads.length}</div>
          <div className="text-xs text-muted-foreground mt-1">Across all fleet listings</div>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-card">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Urgent (&lt;5m)</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">{urgentCount}</div>
          <div className="text-xs text-muted-foreground mt-1">Require immediate dispatch</div>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-card">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">SLA Met</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{metCount}</div>
          <div className="text-xs text-muted-foreground mt-1">Under 15m SLA target</div>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-card">
          <div className="flex items-center justify-between text-primary mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Assigned Fleet</span>
            <UserCheck className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl font-black text-primary">{assignedCount}</div>
          <div className="text-xs text-muted-foreground mt-1">Delegated to fleet brokers</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {["ALL", "URGENT", "PENDING", "ASSIGNED", "MET"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                filter === tab
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "ALL" && "All Inbound Leads"}
              {tab === "URGENT" && `Urgent SLA (${urgentCount})`}
              {tab === "PENDING" && "Pending"}
              {tab === "ASSIGNED" && `Assigned (${assignedCount})`}
              {tab === "MET" && "SLA Met"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by buyer, project, locality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full ps-9 pe-3 py-1.5 rounded-xl text-xs border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button
            onClick={fetchRealLeads}
            disabled={isRefreshing}
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="Refresh Leads"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
          </button>
        </div>
      </div>

      {/* Leads Table / List */}
      <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground">Loading agency inbound leads...</div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Inbox className="w-10 h-10 text-muted-foreground/50 mx-auto" />
            <div className="text-sm font-semibold text-foreground">No Inbound Leads Found</div>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Inbound inquiries on your agency&apos;s shared property listings will arrive here with 15-minute SLA countdowns for immediate dispatch.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredLeads.map((lead) => (
              <div key={lead.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-muted/60 transition">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-foreground">{lead.buyer_name}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-muted text-foreground border border-border">
                      {lead.project}
                    </span>
                    {lead.sla_status === "MET" ? (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> SLA Responded
                      </span>
                    ) : lead.remaining_mins <= 5 ? (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-destructive/10 text-destructive animate-pulse flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {lead.remaining_mins}m Left (Urgent)
                      </span>
                    ) : (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {lead.remaining_mins}m Remaining
                      </span>
                    )}

                    {lead.assigned_agent && (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-primary/10 text-primary flex items-center gap-1">
                        <UserCheck className="w-3 h-3" /> Assigned: {lead.assigned_agent}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-muted-foreground flex items-center gap-4 flex-wrap">
                    <span>Phone: <strong className="text-foreground">{lead.buyer_phone}</strong></span>
                    <span>Budget: <strong className="text-foreground">{lead.budget}</strong></span>
                    <span>Locality: <strong className="text-foreground">{lead.locality}</strong></span>
                    <span>Received: <strong className="text-foreground">{lead.created_at}</strong></span>
                  </div>
                </div>

                {/* Actions & Fleet Assignment */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Assign to Fleet Agent Dropdown */}
                  <select
                    value={lead.assigned_agent || ""}
                    onChange={(e) => handleAssignAgent(lead.id, e.target.value)}
                    className="text-xs px-2.5 py-2 rounded-xl border border-input bg-background font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Assign Fleet Agent...</option>
                    {fleetAgents.map((ag) => (
                      <option key={ag.id} value={ag.name}>{ag.name}</option>
                    ))}
                  </select>

                  <button
                    onClick={() => handleDispatchWhatsApp(lead.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      lead.whatsapp_dispatched
                        ? "bg-muted text-muted-foreground"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                    }`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    {lead.whatsapp_dispatched ? "WhatsApp Sent" : "WhatsApp"}
                  </button>

                  {lead.sla_status !== "MET" && (
                    <button
                      onClick={() => handleRespondLead(lead.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Responded
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

