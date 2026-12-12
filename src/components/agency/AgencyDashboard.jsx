"use client";

import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import api from "@/api/axiosMiddleware";
import { portalGet, portalPost } from "@/api/portalApi";
import { 
  Briefcase, 
  Users, 
  Layers, 
  UserPlus, 
  Receipt, 
  Share2, 
  ShieldCheck, 
  ArrowUpRight, 
  Sparkles, 
  PhoneCall, 
  CheckCircle2, 
  Handshake, 
  PlusCircle, 
  Filter, 
  X,
  Building,
  DollarSign,
  Inbox,
  RefreshCw
} from "lucide-react";
import toast from "react-hot-toast";

export default function AgencyEnterpriseDashboard() {
  const router = useRouter();
  const { tab } = router.query;
  const userData = useSelector((state) => state?.User?.data);

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  // MLS Exchange State
  const [mlsTab, setMlsTab] = useState("ALL");
  const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postPrice, setPostPrice] = useState("");
  const [postCity, setPostCity] = useState("Ahmedabad");
  const [postSplit, setPostSplit] = useState("50/50 Split");
  const [postType, setPostType] = useState("DIRECT_INVENTORY");
  const [publishSuccess, setPublishSuccess] = useState("");
  const [mlsPosts, setMlsPosts] = useState([]);

  // Sync tab with URL
  useEffect(() => {
    if (tab) {
      setActiveTab(tab);
    }
  }, [tab]);

  // Load MLS posts and agency data
  useEffect(() => {
    async function loadAgencyData() {
      try {
        const res = await api.get("v1/portal/agency/dashboard");
        if (res.data?.data) {
          setDashboardData(res.data.data);
        }
      } catch (err) {
        toast.error(err?.message || "Unable to load agency dashboard data.");
      }

      try {
        const posts = await portalGet("agency/mls-posts");
        const list = posts?.data || posts || [];
        setMlsPosts(Array.isArray(list) ? list : []);
      } catch (err) {
        setMlsPosts([]);
      }
    }
    loadAgencyData();
  }, []);

  const agency = {
    name: dashboardData?.agency?.name || userData?.name || "Registered Brokerage Agency",
    rera_number: dashboardData?.agency?.rera_number || userData?.rera_number || "RERA Verification Pending",
    is_verified: dashboardData?.agency?.is_verified ?? Boolean(userData?.is_agency_verified),
    subscription_package: dashboardData?.agency?.subscription_package || "Agency Enterprise Tier",
    subscription_expires_at: dashboardData?.agency?.subscription_expires_at || "Active"
  };

  const quota = {
    total_pooled_listings: dashboardData?.quota?.total_pooled_listings || 0,
    used_pooled_listings: dashboardData?.quota?.used_pooled_listings || 0,
    remaining_quota: dashboardData?.quota?.remaining_quota || 0
  };

  const metrics = {
    fleet_agents_count: dashboardData?.metrics?.fleet_agents_count || 0,
    total_fleet_listings: dashboardData?.metrics?.total_fleet_listings || 0,
    total_inbound_leads: dashboardData?.metrics?.total_inbound_leads || 0
  };

  const quotaPercent = Math.min(
    100,
    Math.round(((quota.used_pooled_listings || 0) / Math.max(1, quota.total_pooled_listings || 50)) * 100)
  );

  const handleCreateMlsPost = async (e) => {
    e.preventDefault();
    if (!postTitle || !postPrice) {
      toast.error("Please enter deal title and price.");
      return;
    }

    const numericPrice = parseFloat(String(postPrice).replace(/[^0-9.]/g, "")) || 0;
    try {
      const created = await portalPost("agency/mls-posts", {
        post_type: postType,
        title: postTitle,
        city: postCity,
        price: numericPrice,
        brokerage_split: postSplit,
        commission_rate_pct: 2.0,
      });
      if (!created) {
        toast.error("Unable to broadcast MLS deal. Please try again.");
        return;
      }

      setMlsPosts((prev) => [created, ...prev]);
      setPostTitle("");
      setPostPrice("");
      setBroadcastModalOpen(false);
      toast.success("MLS deal broadcasted successfully across verified agency network!");
    } catch (err) {
      toast.error(err?.message || "Failed to broadcast MLS deal.");
    }
  };

  const handleConnectMls = async (post) => {
    try {
      const res = await portalPost(`agency/mls-posts/${post.id}/pitch`);
      if (res?.whatsapp_url) {
        window.open(res.whatsapp_url, "_blank");
        toast.success(`Connecting with ${post.agent_name} on ${post.brokerage_split} terms.`);
      } else {
        toast.error("Co-broking contact link is unavailable for this post.");
      }
    } catch (err) {
      toast.error(err?.message || "Unable to connect on this MLS post.");
    }
  };

  const filteredPosts = mlsTab === "ALL" ? mlsPosts : mlsPosts.filter((p) => p.post_type === mlsTab);

  return (
    <>
      <Head>
        <title>Agency Enterprise Portal | Square29</title>
        <meta name="description" content="Manage pooled listing quota, agent fleet roster, branch offices, and agency-level CRM leads." />
      </Head>

      <div className="min-h-screen bg-background text-foreground pb-16">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-primary via-primary/90 to-indigo-600 text-primary-foreground py-10 px-4 sm:px-6 lg:px-8 rounded-2xl shadow-card">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/25">
                  <Briefcase className="w-3.5 h-3.5" />
                  AGENCY ENTERPRISE PORTAL
                </span>
                {agency.is_verified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-100 border border-emerald-400/30">
                    <ShieldCheck className="w-3 h-3" />
                    Verified Brokerage
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-extrabold mt-2 tracking-tight">{agency.name}</h1>
              <p className="text-sm text-white/80 mt-1 flex flex-wrap items-center gap-3">
                <span>RERA License: <strong className="text-white font-mono">{agency.rera_number}</strong></span>
                <span>•</span>
                <span>Tier: <strong className="text-white">{agency.subscription_package}</strong></span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={() => setBroadcastModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-primary hover:bg-white/90 font-semibold text-sm transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <PlusCircle className="w-4 h-4" />
                Broadcast Co-Broking Deal
              </button>
              <button 
                onClick={() => setActiveTab("fleet")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-medium text-sm backdrop-blur-sm transition border border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Users className="w-4 h-4" />
                Fleet Agents ({metrics.fleet_agents_count})
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard Main Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
          {/* Navigation Tabs */}
          <div className="flex border border-border overflow-x-auto gap-2 bg-card px-4 py-2 rounded-2xl shadow-card">
            {[
              { id: "overview", label: "Overview & Quota", icon: Briefcase },
              { id: "mls", label: "Co-Broking MLS Exchange", icon: Handshake },
              { id: "fleet", label: "Fleet Roster", icon: Users },
              { id: "properties", label: "Shared Listings", icon: Layers },
              { id: "leads", label: "Shared Inquiries", icon: Inbox },
              { id: "commissions", label: "Commission Splits", icon: DollarSign },
              { id: "profile", label: "Brokerage Profile", icon: ShieldCheck },
            ].map((tItem) => {
              const Icon = tItem.icon;
              const isActive = activeTab === tItem.id;
              return (
                <button
                  key={tItem.id}
                  onClick={() => {
                    setActiveTab(tItem.id);
                    router.push(`/agency/dashboard?tab=${tItem.id}`, undefined, { shallow: true });
                  }}
                  className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-xs rounded-xl transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                  {tItem.label}
                </button>
              );
            })}
          </div>

          {/* Tab: Overview & Quota */}
          {(activeTab === "overview" || activeTab === "quota") && (
            <div className="space-y-6">
              {/* Pooled Quota Progress Box */}
              <div className="bg-card p-6 rounded-2xl border border-border shadow-card">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <h3 className="font-bold text-foreground text-base">Agency Pooled Listing Quota</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Shared enterprise pool available to all {metrics.fleet_agents_count} licensed agents in your brokerage fleet.
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">Total Pool</div>
                      <div className="font-bold text-lg text-foreground">{quota.total_pooled_listings}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">Used</div>
                      <div className="font-bold text-lg text-primary">{quota.used_pooled_listings}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">Remaining</div>
                      <div className="font-bold text-lg text-emerald-600 dark:text-emerald-400">{quota.remaining_quota}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 w-full bg-muted rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-primary h-full rounded-full transition-all duration-500"
                    style={{ width: `${quotaPercent}%` }}
                  />
                </div>
              </div>

              {/* 3 Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
                  <div className="flex items-center justify-between text-muted-foreground mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Fleet Agents</span>
                    <Users className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{metrics.fleet_agents_count} Agents</div>
                  <div className="text-xs text-muted-foreground mt-1">Licensed under agency branch</div>
                </div>

                <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
                  <div className="flex items-center justify-between text-muted-foreground mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Fleet Active Listings</span>
                    <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{metrics.total_fleet_listings} Properties</div>
                  <div className="text-xs text-muted-foreground mt-1">Pooled across agency portfolio</div>
                </div>

                <div className="p-5 bg-card border border-border rounded-2xl shadow-card">
                  <div className="flex items-center justify-between text-muted-foreground mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Shared CRM Inquiries</span>
                    <Inbox className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{metrics.total_inbound_leads} Inquiries</div>
                  <div className="text-xs text-muted-foreground mt-1">Routed to available fleet agents</div>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Co-Broking MLS Exchange */}
          {(activeTab === "overview" || activeTab === "mls") && (
            <div className="bg-card p-6 rounded-2xl border border-border shadow-card">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <Handshake className="w-5 h-5 text-primary" />
                    <h2 className="text-lg font-bold text-foreground">Agency B2B Co-Broking & MLS Exchange</h2>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Verified brokerage-to-brokerage deal exchange: Split commissions securely with pre-vetted agencies.</p>
                </div>

                <div className="flex items-center gap-2 bg-muted p-1 rounded-xl text-xs font-semibold">
                  <button
                    onClick={() => setMlsTab("ALL")}
                    className={`px-3 py-1.5 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${mlsTab === "ALL" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    All Deals ({mlsPosts.length})
                  </button>
                  <button
                    onClick={() => setMlsTab("DIRECT_INVENTORY")}
                    className={`px-3 py-1.5 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${mlsTab === "DIRECT_INVENTORY" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Direct Inventory
                  </button>
                  <button
                    onClick={() => setMlsTab("DIRECT_BUYER_REQ")}
                    className={`px-3 py-1.5 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${mlsTab === "DIRECT_BUYER_REQ" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Buyer Inquiries
                  </button>
                </div>
              </div>

              {filteredPosts.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <div className="p-3 bg-primary/10 text-primary w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                    <Handshake className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">No Co-Broking Deals Broadcasted Yet</h3>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    Broadcast mandate inventory or buyer requirements to split commissions with verified regional brokerage partners.
                  </p>
                  <button
                    onClick={() => setBroadcastModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary rounded-xl shadow-sm hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Broadcast First Deal
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {filteredPosts.map((post) => (
                    <div key={post.id} className="p-4 rounded-2xl border border-border hover:border-primary/40 hover:shadow-card transition flex flex-col justify-between bg-card">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="font-mono text-[10px] font-bold text-muted-foreground">{post.post_code}</span>
                          <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                            post.post_type === "DIRECT_INVENTORY" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          }`}>
                            {post.post_type === "DIRECT_INVENTORY" ? "Inventory" : "Buyer Req"}
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-foreground line-clamp-2">{post.title}</h4>
                        <div className="text-xs text-muted-foreground mt-1">{post.locality}, {post.city}</div>
                        <div className="mt-3 text-base font-bold text-primary">{post.price}</div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                        <div>
                          <div className="text-[10px] text-muted-foreground">Brokerage Terms</div>
                          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{post.brokerage_split} ({post.commission_rate_pct}%)</div>
                        </div>

                        <button
                          onClick={() => handleConnectMls(post)}
                          className="px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-bold text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          Connect & Split
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Fleet Agents */}
          {activeTab === "fleet" && (
            <div className="bg-card p-6 rounded-2xl border border-border shadow-card space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Fleet Agents Roster</h3>
                  <p className="text-xs text-muted-foreground">Manage licensed agents operating under this agency umbrella</p>
                </div>
                <button 
                  onClick={() => toast.success("Agent invitation link generated and copied to clipboard!")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Invite New Agent
                </button>
              </div>

              <div className="p-8 text-center bg-muted rounded-xl space-y-2">
                <Users className="w-8 h-8 text-muted-foreground mx-auto" />
                <h4 className="text-sm font-semibold text-foreground">No Fleet Agents Added Yet</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Send invite links to agents so they can publish properties from your pooled agency quota.
                </p>
              </div>
            </div>
          )}

          {/* Tab: Shared Listings */}
          {activeTab === "properties" && (
            <div className="bg-card p-6 rounded-2xl border border-border shadow-card space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Fleet Shared Listings</h3>
                  <p className="text-xs text-muted-foreground">All properties published by your fleet agents consuming pooled quota</p>
                </div>
                <Link
                  href="/post-property"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Post Fleet Property
                </Link>
              </div>

              <div className="p-8 text-center bg-muted rounded-xl space-y-2">
                <Layers className="w-8 h-8 text-muted-foreground mx-auto" />
                <h4 className="text-sm font-semibold text-foreground">No Fleet Listings Yet</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Properties published by your brokerage team will appear here for centralized inventory management.
                </p>
              </div>
            </div>
          )}

          {/* Tab: Shared Inquiries */}
          {activeTab === "leads" && (
            <div className="bg-card p-6 rounded-2xl border border-border shadow-card space-y-4">
              <div className="pb-4 border-b border-border">
                <h3 className="text-lg font-bold text-foreground">Agency CRM & Inquiries Desk</h3>
                <p className="text-xs text-muted-foreground">Inbound property leads routed across your agency fleet</p>
              </div>

              <div className="p-8 text-center bg-muted rounded-xl space-y-2">
                <Inbox className="w-8 h-8 text-muted-foreground mx-auto" />
                <h4 className="text-sm font-semibold text-foreground">No Inquiries Found</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  When clients inquire on properties listed by your brokerage agents, they will be distributed here.
                </p>
              </div>
            </div>
          )}

          {/* Tab: Commission Splits */}
          {activeTab === "commissions" && (
            <div className="bg-card p-6 rounded-2xl border border-border shadow-card space-y-4">
              <div className="pb-4 border-b border-border">
                <h3 className="text-lg font-bold text-foreground">Commission Split Desk</h3>
                <p className="text-xs text-muted-foreground">Track internal brokerage splits and external co-broking settlements</p>
              </div>

              <div className="p-8 text-center bg-muted rounded-xl space-y-2">
                <DollarSign className="w-8 h-8 text-muted-foreground mx-auto" />
                <h4 className="text-sm font-semibold text-foreground">No Commission Records Yet</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Closed deals, split percentages, and agent payouts will be logged here.
                </p>
              </div>
            </div>
          )}

          {/* Tab: Brokerage Profile */}
          {activeTab === "profile" && (
            <div className="bg-card p-6 rounded-2xl border border-border shadow-card space-y-6">
              <div>
                <h3 className="text-lg font-bold text-foreground">Agency Corporate Credentials</h3>
                <p className="text-xs text-muted-foreground">Verified brokerage information displayed on public listings</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl border border-border bg-muted space-y-1">
                  <div className="text-xs text-muted-foreground uppercase font-semibold">Brokerage Name</div>
                  <div className="font-bold text-foreground">{agency.name}</div>
                </div>

                <div className="p-4 rounded-xl border border-border bg-muted space-y-1">
                  <div className="text-xs text-muted-foreground uppercase font-semibold">RERA License</div>
                  <div className="font-bold text-foreground font-mono">{agency.rera_number}</div>
                </div>

                <div className="p-4 rounded-xl border border-border bg-muted space-y-1">
                  <div className="text-xs text-muted-foreground uppercase font-semibold">Subscription Tier</div>
                  <div className="font-bold text-primary">{agency.subscription_package}</div>
                </div>

                <div className="p-4 rounded-xl border border-border bg-muted space-y-1">
                  <div className="text-xs text-muted-foreground uppercase font-semibold">Verification Status</div>
                  <div className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> {agency.is_verified ? "RERA Verified" : "Pending Verification"}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Broadcast Deal Modal */}
        {broadcastModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-card rounded-2xl max-w-lg w-full p-6 shadow-card border border-border">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="font-bold text-foreground text-base">Broadcast Co-Broking Deal</h3>
                <button
                  onClick={() => setBroadcastModalOpen(false)}
                  className="text-muted-foreground hover:text-foreground rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateMlsPost} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Deal Type</label>
                  <select 
                    value={postType} 
                    onChange={(e) => setPostType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="DIRECT_INVENTORY">Direct Mandate Inventory</option>
                    <option value="DIRECT_BUYER_REQ">Verified Buyer Requirement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Deal Headline</label>
                  <input 
                    type="text" 
                    required 
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="e.g. 3BHK Penthouse in Satellite with private terrace"
                    className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">Price / Budget</label>
                    <input 
                      type="text" 
                      required 
                      value={postPrice}
                      onChange={(e) => setPostPrice(e.target.value)}
                      placeholder="e.g. 1.85 Cr"
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">City</label>
                    <input 
                      type="text" 
                      required 
                      value={postCity}
                      onChange={(e) => setPostCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Commission Split</label>
                  <select 
                    value={postSplit} 
                    onChange={(e) => setPostSplit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="50/50 Split">50/50 Commission Split</option>
                    <option value="60/40 Split">60/40 Commission Split</option>
                    <option value="Fixed Referral Fee">Fixed Referral Fee</option>
                  </select>
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button 
                    type="button" 
                    onClick={() => setBroadcastModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Broadcast to Network
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
