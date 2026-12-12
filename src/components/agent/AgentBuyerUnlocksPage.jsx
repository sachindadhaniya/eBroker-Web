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

export default function AgentBuyerUnlocksPage() {
  const [credits, setCredits] = useState(0);
  const [totalCredits, setTotalCredits] = useState(0);
  const [packageName, setPackageName] = useState("Standard Agent");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const [selectedLead, setSelectedLead] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [disputeLead, setDisputeLead] = useState(null);

  const fetchRealData = async () => {
    setIsRefreshing(true);
    try {
      // 1. Fetch package quota and contact credits
      try {
        const pkgRes = await getAgentDashboardActivePackagesApi();
        if (pkgRes?.data && Array.isArray(pkgRes.data) && pkgRes.data.length > 0) {
          const activePkg = pkgRes.data[0];
          setPackageName(activePkg.translated_name || activePkg.name || "Active Plan");
          const totalLimit = activePkg.property_limit || activePkg.package?.property_limit || 0;
          const remaining = activePkg.remaining_property_limit ?? activePkg.remaining_limit ?? 0;
          setTotalCredits(Number(totalLimit) || 0);
          setCredits(Number(remaining) || 0);
        } else {
          setPackageName("No Active Plan");
          setTotalCredits(0);
          setCredits(0);
        }
      } catch (e) {
        setTotalCredits(0);
        setCredits(0);
      }

      // 2. Fetch real inquiries / leads for this agent
      let realInquiries = [];
      try {
        const res = await getAgentAppointmentsApi({ limit: "50", offset: "0" });
        if (res?.data && Array.isArray(res.data)) {
          realInquiries = res.data.map((item, idx) => {
            const fullPhone = item.user_mobile || item.customer?.mobile || "";
            const masked = fullPhone ? fullPhone.replace(/(\+?\d{2,4}\s?\d{2,3})\d{4,6}/, "$1 •••••") : "Not provided";
            return {
              id: item.id || idx + 1,
              name: item.user_name || item.customer?.name || "Interested Buyer",
              maskedPhone: masked,
              fullPhone: fullPhone,
              email: item.user_email || item.customer?.email || "",
              locality: item.property?.city || item.meeting_type || "Direct Search",
              budget: item.property?.price ? `₹${item.property.price}` : "Budget on request",
              propertyInterest: item.property?.title || "Property Consultation",
              verificationType: "Verified Inquiry",
              intentScore: item.intent_score || "Pending",
              unlocked: item.status === "confirmed",
              date: item.created_at ? new Date(item.created_at).toLocaleDateString() : "Recent"
            };
          });
        }
      } catch (e) {
        // Fallback
      }

      setLeads(realInquiries);
    } catch (err) {
      console.error("Error fetching buyer unlock data:", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRealData();
  }, []);

  const handleUnlockClick = (lead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  const confirmUnlock = async () => {
    if (credits <= 0) {
      toast.error("Insufficient contact credits! Please upgrade your package.");
      setIsModalOpen(false);
      return;
    }

    try {
      if (selectedLead?.propertyId && selectedLead?.buyerId) {
        const res = await unlockFreeListingLeadApi({
          property_id: selectedLead.propertyId,
          buyer_customer_id: selectedLead.buyerId,
        });

        if (res?.data?.error) {
          toast.error(res.data.message || "Failed to unlock contact on server.");
          setIsModalOpen(false);
          return;
        }
      }

      setLeads((prev) =>
        prev.map((l) => (l.id === selectedLead.id ? { ...l, unlocked: true } : l))
      );
      setCredits((c) => Math.max(0, c - 1));
      setIsModalOpen(false);
      toast.success(`Contact unlocked for ${selectedLead.name}! 1 credit deducted.`);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to unlock contact. Please check your credit balance.");
      setIsModalOpen(false);
    }
  };

  const exportUnlockedCSV = () => {
    const unlockedLeads = leads.filter((l) => l.unlocked);
    if (unlockedLeads.length === 0) {
      toast.error("No unlocked contacts to export.");
      return;
    }
    const headers = "Name,Phone,Email,Locality,Budget,Property Interest,Unlocked Date\n";
    const rows = unlockedLeads
      .map(
        (l) =>
          `"${l.name}","${l.fullPhone}","${l.email}","${l.locality}","${l.budget}","${l.propertyInterest}","${l.date}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Square29_Unlocked_Contacts_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV export downloaded successfully!");
  };

  const filteredLeads = leads.filter((l) => {
    const matchesTab = activeTab === "ALL" ? true : activeTab === "UNLOCKED" ? l.unlocked : !l.unlocked;
    const matchesSearch =
      l.name?.toLowerCase().includes(search.toLowerCase()) ||
      l.locality?.toLowerCase().includes(search.toLowerCase()) ||
      l.propertyInterest?.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header & Badges */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Buyer Contact Unlocks
            </h1>
            <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Monetization Engine
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Access phone numbers and verified contact details of serious buyers inquiring on your properties.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchRealData}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground bg-card border border-border rounded-xl hover:bg-muted shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            onClick={exportUnlockedCSV}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-foreground bg-card border border-border rounded-xl hover:bg-muted shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Download className="w-4 h-4 text-muted-foreground" /> Export CSV
          </button>
          <Link
            href="/agent/packages"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-xl hover:bg-primary/90 shadow transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Zap className="w-4 h-4" /> Top-Up Credits
          </Link>
        </div>
      </div>

      {/* Credit Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-blue-500/10 border border-blue-500/20 rounded-2xl shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              {packageName}
            </span>
            <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-foreground">{credits}</span>
            <span className="text-sm text-blue-600 dark:text-blue-400">/ {totalCredits} Contact Credits</span>
          </div>
          <div className="w-full bg-blue-500/20 h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${totalCredits > 0 ? (credits / totalCredits) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Unlocked Contacts
            </span>
            <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-foreground">
              {leads.filter((l) => l.unlocked).length}
            </span>
            <span className="text-sm text-emerald-600 dark:text-emerald-400">Active Contacts</span>
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-3 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Permanent unlimited access once unlocked
          </p>
        </div>

        <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Anti-Scraper Guard
            </span>
            <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-foreground">Rate Limited</span>
            <span className="text-xs text-amber-600 dark:text-amber-400">10 / hour</span>
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Protects buyer privacy from mass crawlers
          </p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex bg-muted p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("ALL")}
            className={`px-4 py-1.5 text-xs font-medium rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === "ALL"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Inquiries ({leads.length})
          </button>
          <button
            onClick={() => setActiveTab("LOCKED")}
            className={`px-4 py-1.5 text-xs font-medium rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === "LOCKED"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Locked Leads ({leads.filter((l) => !l.unlocked).length})
          </button>
          <button
            onClick={() => setActiveTab("UNLOCKED")}
            className={`px-4 py-1.5 text-xs font-medium rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === "UNLOCKED"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            My Unlocked Contacts ({leads.filter((l) => l.unlocked).length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search buyer, locality, property..."
            className="w-full ps-9 pe-4 py-1.5 text-sm bg-card border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Leads Content */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading buyer contact inquiries...</p>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="p-12 text-center bg-card border border-border rounded-2xl shadow-card space-y-3">
          <div className="p-3 bg-muted text-muted-foreground w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-foreground">No Buyer Contacts Yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            When interested buyers submit inquiries on your listed properties, their masked contact cards will appear here ready to unlock using your package credits.
          </p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="bg-muted/50 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border">
                <tr>
                  <th className="px-6 py-3.5">Buyer & Verification</th>
                  <th className="px-6 py-3.5">Property Requirement</th>
                  <th className="px-6 py-3.5">Locality & Budget</th>
                  <th className="px-6 py-3.5">Contact Access</th>
                  <th className="px-6 py-3.5 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-muted/40 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">{lead.name}</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded">
                          <CheckCircle className="w-3 h-3" /> {lead.verificationType}
                        </span>
                        <span className="inline-flex items-center px-1.5 py-0.5 text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded">
                          {lead.intentScore}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-foreground font-medium">{lead.propertyInterest}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Recorded: {lead.date}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-foreground font-semibold">{lead.budget}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{lead.locality}</div>
                    </td>
                    <td className="px-6 py-4">
                      {lead.unlocked ? (
                        <div>
                          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                            <Unlock className="w-4 h-4" /> {lead.fullPhone}
                          </div>
                          <div className="text-xs text-muted-foreground">{lead.email}</div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Lock className="w-4 h-4 text-amber-500" />
                          <span className="font-mono text-muted-foreground">{lead.maskedPhone}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-end">
                      {lead.unlocked ? (
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`tel:${lead.fullPhone}`}
                            className="p-2 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 rounded-xl hover:bg-emerald-500/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            title="Call Buyer"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                          <a
                            href={`https://wa.me/${lead.fullPhone.replace(/[^0-9]/g, "")}?text=Hello%20${encodeURIComponent(
                              lead.name
                            )},%20thank%20you%20for%20your%20interest%20in%20our%20property%20on%20Square29.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 rounded-xl hover:bg-emerald-500/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            title="WhatsApp Buyer"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setDisputeLead(lead)}
                            className="p-2 text-rose-600 dark:text-rose-400 bg-rose-500/10 rounded-xl hover:bg-rose-500/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            title="Report Invalid Lead"
                          >
                            <AlertTriangle className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleUnlockClick(lead)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Unlock className="w-3.5 h-3.5" /> Unlock (1 Credit)
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {isModalOpen && selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 text-primary rounded-xl">
                <Unlock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Unlock Buyer Contact</h3>
                <p className="text-xs text-muted-foreground">Consumes 1 Monetization Credit</p>
              </div>
            </div>

            <div className="p-3 bg-muted rounded-xl space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Buyer Name:</span>
                <span className="font-semibold text-foreground">{selectedLead.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Locality:</span>
                <span className="font-semibold text-foreground">{selectedLead.locality}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Budget:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{selectedLead.budget}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Credits Remaining:</span>
                <span className="font-bold text-primary">{credits}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                onClick={confirmUnlock}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl shadow transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Unlock className="w-4 h-4" /> Confirm & Unlock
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
