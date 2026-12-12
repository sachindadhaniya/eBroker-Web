"use client";
import React, { useState, useEffect } from "react";
import {
  CreditCard,
  ShieldCheck,
  Lock,
  Unlock,
  Phone,
  MessageCircle,
  Download,
  Search,
  CheckCircle,
  AlertTriangle,
  Zap,
  UserCheck,
  Building,
  RefreshCw,
  Inbox
} from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
import { getAgentDashboardActivePackagesApi, getAgentAppointmentsApi, unlockFreeListingLeadApi } from "@/api/apiRoutes";
import api from "@/api/axiosMiddleware";
import ReportInvalidLeadModal from "../leads/ReportInvalidLeadModal";

export default function AgencyBuyerUnlocksPage() {
  const [credits, setCredits] = useState(25);
  const [totalCredits, setTotalCredits] = useState(50);
  const [packageName, setPackageName] = useState("Agency Enterprise Plan");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const [selectedLead, setSelectedLead] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [disputeLead, setDisputeLead] = useState(null);

  const [fleetAgents] = useState([]);

  const fetchRealData = async () => {
    setIsRefreshing(true);
    try {
      try {
        const pkgRes = await getAgentDashboardActivePackagesApi();
        if (pkgRes?.data && Array.isArray(pkgRes.data) && pkgRes.data.length > 0) {
          const activePkg = pkgRes.data[0];
          setPackageName(activePkg.translated_name || activePkg.name || "Agency Enterprise Tier");
          const totalLimit = activePkg.property_limit || activePkg.package?.property_limit || 0;
          const remaining = activePkg.remaining_property_limit ?? activePkg.remaining_limit ?? 0;
          setTotalCredits(Number(totalLimit) || 0);
          setCredits(Number(remaining) || 0);
        }
      } catch (e) {}

      let realInquiries = [];
      try {
        const res = await getAgentAppointmentsApi({ limit: "50", offset: "0" });
        if (res?.data && Array.isArray(res.data)) {
          realInquiries = res.data.map((item, idx) => {
            const fullPhone = item.user_mobile || item.customer?.mobile || "";
            const masked = fullPhone ? fullPhone.replace(/(\+?\d{2,4}\s?\d{2,3})\d{4,6}/, "$1 •••••") : "Not provided";
            return {
              id: item.id || idx + 1,
              propertyId: item.property_id || item.property?.id || null,
              buyerCustomerId: item.user_id || item.customer_id || item.customer?.id || null,
              name: item.user_name || item.customer?.name || "Verified Buyer Mandate",
              fullPhone: fullPhone,
              phone: masked,
              propertyTitle: item.property?.title || "Fleet Property Inquiry",
              price: item.property?.price ? `₹${item.property.price}` : "Price on request",
              city: item.property?.city || item.meeting_type || "—",
              unlocked: false,
              verifiedRera: true,
              intentScore: item.intent_score ?? null,
              date: item.created_at ? new Date(item.created_at).toLocaleDateString() : "Recent",
              assigned_agent: null
            };
          });
        }
      } catch (e) {}

      setLeads(realInquiries);
    } catch (error) {
      console.error("Error loading agency unlock leads:", error);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRealData();
  }, []);

  const handleOpenUnlockModal = (lead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  const handleConfirmUnlock = async () => {
    if (credits <= 0) {
      toast.error("Insufficient pooled contact credits! Please upgrade your agency enterprise package.");
      return;
    }

    try {
      if (selectedLead?.propertyId && selectedLead?.buyerCustomerId) {
        const res = await unlockFreeListingLeadApi({
          property_id: selectedLead.propertyId,
          buyer_customer_id: selectedLead.buyerCustomerId,
          payment_method: "pay_as_you_go",
        });
        if (res?.error) {
          toast.error(res?.message || "Failed to unlock buyer contact.");
          return;
        }
      }
    } catch (e) {
      toast.error(e?.response?.data?.message || e?.message || "Failed to unlock buyer contact.");
      return;
    }

    setCredits((prev) => Math.max(0, prev - 1));
    setLeads((prev) =>
      prev.map((l) =>
        l.id === selectedLead.id
          ? { ...l, unlocked: true, phone: l.fullPhone }
          : l
      )
    );

    setIsModalOpen(false);
    toast.success(`Buyer contact unlocked using 1 pooled credit!`);
  };

  const handleAssignAgent = (leadId, agentName) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, assigned_agent: agentName } : l));
    toast.success(`Contact mandate assigned to fleet agent: ${agentName}`);
  };

  const filteredLeads = leads.filter((lead) => {
    if (activeTab === "UNLOCKED") return lead.unlocked;
    if (activeTab === "LOCKED") return !lead.unlocked;
    if (activeTab === "HIGH_INTENT") return lead.intentScore >= 90;
    return true;
  }).filter((lead) => {
    if (!search) return true;
    return (
      lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.propertyTitle.toLowerCase().includes(search.toLowerCase()) ||
      lead.city.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-primary via-primary/90 to-indigo-600 rounded-2xl p-6 md:p-8 text-primary-foreground shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold mb-3">
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            Agency Pooled Credits Hub
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Buyer Contact Unlocks & Credit Allocation
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Unlock direct verified buyer contact numbers using your agency&apos;s pooled enterprise credits and delegate prospective buyers directly to fleet agents.
          </p>
        </div>
      </div>

      {/* Credit Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-2xl p-5 border border-border shadow-card">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Available Pooled Credits</span>
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <div className="text-3xl font-black text-foreground">{credits}</div>
          <div className="text-xs text-primary font-semibold mt-1">Shared across all fleet brokers</div>
        </div>

        <div className="bg-card rounded-2xl p-5 border border-border shadow-card">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Credit Allowance</span>
            <CreditCard className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold text-foreground">{totalCredits}</div>
          <div className="text-xs text-muted-foreground mt-1">{packageName}</div>
        </div>

        <div className="bg-card rounded-2xl p-5 border border-border shadow-card">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Unlocked Buyers</span>
            <Unlock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {leads.filter((l) => l.unlocked).length}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Direct contact enabled</div>
        </div>

        <div className="bg-card rounded-2xl p-5 border border-border shadow-card">
          <div className="flex items-center justify-between text-primary mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Assigned to Fleet</span>
            <UserCheck className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl font-bold text-primary">
            {leads.filter((l) => Boolean(l.assigned_agent)).length}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Delegated mandates</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {["ALL", "LOCKED", "UNLOCKED", "HIGH_INTENT"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeTab === tab
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "ALL" && `All Inquiries (${leads.length})`}
              {tab === "LOCKED" && `Locked Contacts (${leads.filter(l => !l.unlocked).length})`}
              {tab === "UNLOCKED" && `Unlocked (${leads.filter(l => l.unlocked).length})`}
              {tab === "HIGH_INTENT" && "High Intent (&gt;90%)"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by buyer, property..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full ps-9 pe-3 py-1.5 rounded-xl text-xs border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button
            onClick={fetchRealData}
            disabled={isRefreshing}
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="Refresh Inquiries"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
          </button>
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground">Loading buyer inquiries...</div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Inbox className="w-10 h-10 text-muted-foreground/50 mx-auto" />
            <div className="text-sm font-semibold text-foreground">No Buyer Leads to Unlock</div>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Buyer leads generated from your fleet listings will appear here. You can unlock verified phone and WhatsApp details with 1 pooled credit.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredLeads.map((lead) => (
              <div key={lead.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-muted/60 transition">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-foreground">{lead.name}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-muted text-foreground border border-border">
                      {lead.propertyTitle}
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      Intent Score: {lead.intentScore}%
                    </span>
                    {lead.unlocked ? (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Unlock className="w-3 h-3" /> Contact Unlocked
                      </span>
                    ) : (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-muted text-muted-foreground flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                    {lead.assigned_agent && (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-primary/10 text-primary flex items-center gap-1">
                        <UserCheck className="w-3 h-3" /> Assigned: {lead.assigned_agent}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-muted-foreground flex items-center gap-4 flex-wrap">
                    <span>Phone: <strong className="font-mono text-foreground">{lead.phone}</strong></span>
                    <span>Locality: <strong className="text-foreground">{lead.city}</strong></span>
                    <span>Budget: <strong className="text-foreground">{lead.price}</strong></span>
                    <span>Date: <strong className="text-foreground">{lead.date}</strong></span>
                  </div>
                </div>

                {/* Actions & Fleet Delegation */}
                <div className="flex items-center gap-2 flex-wrap">
                  {lead.unlocked ? (
                    <>
                      <select
                        value={lead.assigned_agent || ""}
                        onChange={(e) => handleAssignAgent(lead.id, e.target.value)}
                        className="text-xs px-2.5 py-2 rounded-xl border border-input bg-background font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="">Assign Fleet Broker...</option>
                        {fleetAgents.map((ag) => (
                          <option key={ag.id} value={ag.name}>{ag.name}</option>
                        ))}
                      </select>

                      <a
                        href={`https://wa.me/${lead.fullPhone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>

                      <a
                        href={`tel:${lead.fullPhone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-foreground hover:bg-foreground/90 text-background text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call
                      </a>

                      <button
                        type="button"
                        onClick={() => setDisputeLead(lead)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        title="Report Invalid Lead"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Report
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleOpenUnlockModal(lead)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      Unlock (1 Pooled Credit)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Unlock Confirmation Modal */}
      {isModalOpen && selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl max-w-md w-full p-6 shadow-card border border-border space-y-5 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-black text-foreground">Unlock Buyer Contact Number</h3>
              <p className="text-xs text-muted-foreground mt-1">
                This operation will consume 1 pooled contact credit from your agency enterprise allowance.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-muted border border-border space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Buyer Name:</span>
                <span className="font-bold text-foreground">{selectedLead.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Inquired Listing:</span>
                <span className="font-semibold text-foreground">{selectedLead.propertyTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pooled Credits Remaining:</span>
                <span className="font-bold text-primary">{credits} Credits</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-1/2 py-2.5 rounded-xl border border-border text-foreground text-xs font-bold hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmUnlock}
                className="w-1/2 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Confirm Unlock
              </button>
            </div>
          </div>
        </div>
      )}

      <ReportInvalidLeadModal
        isOpen={Boolean(disputeLead)}
        onClose={() => setDisputeLead(null)}
        leadType="unlock_lead"
        leadId={disputeLead?.id}
        leadLabel={disputeLead?.name || disputeLead?.propertyTitle || ""}
      />
    </div>
  );
}

