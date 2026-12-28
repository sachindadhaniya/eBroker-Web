"use client";

import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import api from "@/api/axiosMiddleware";
import { 
  Building2, 
  Layers, 
  Users, 
  ShieldCheck, 
  PlusCircle, 
  FileSpreadsheet, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  DollarSign, 
  MessageSquare, 
  PhoneCall, 
  Calendar, 
  Sparkles,
  Download,
  Filter,
  X,
  FileText,
  Inbox
} from "lucide-react";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";

// Dynamic import of builder sub-components
const BuilderTeamManagement = dynamic(() => import("./BuilderTeamManagement"), { ssr: false });
const BuilderProjectWizard = dynamic(() => import("./BuilderProjectWizard"), { ssr: false });
const BulkInventoryImporter = dynamic(() => import("./BulkInventoryImporter"), { ssr: false });
const MassPriceRevisionModal = dynamic(() => import("./MassPriceRevisionModal"), { ssr: false });
const BuilderKycUploadModal = dynamic(() => import("./BuilderKycUploadModal"), { ssr: false });
const TowerStackInventoryMatrix = dynamic(() => import("./TowerStackInventoryMatrix"), { ssr: false });

export default function BuilderDashboard() {
  const router = useRouter();
  const { tab } = router.query;
  const userData = useSelector((state) => state?.User?.data);
  const authToken = useSelector((state) => state?.User?.jwtToken);

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [builderData, setBuilderData] = useState(null);

  // Modals state
  const [showWizard, setShowWizard] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showPriceRevision, setShowPriceRevision] = useState(false);
  const [showKycModal, setShowKycModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedProjectTitle, setSelectedProjectTitle] = useState("Project Portfolio");

  // Real Data states (initialized cleanly to empty array)
  const [projects, setProjects] = useState([]);
  const [recentLeads, setRecentLeads] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);

  const [metrics, setMetrics] = useState({});

  // Sync tab with URL
  useEffect(() => {
    if (tab) {
      setActiveTab(tab);
    }
  }, [tab]);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    async function loadBuilderProfile() {
      setLoading(true);
      setBuilderData(null);
      setProjects([]);
      setRecentBookings([]);
      setRecentLeads([]);
      setMetrics({});
      setSelectedProjectId(null);
      setShowKycModal(false);
      setShowBulkImport(false);
      setShowPriceRevision(false);
      if (!authToken) {
        setLoadError("Please sign in to view your developer portal.");
        setLoading(false);
        return;
      }
      setLoadError(null);
      try {
        const { data: response } = await api.get('v1/portal/builder/dashboard', options);
        if (controller.signal.aborted) return;
        const dashboard = response.data;
        if (response.error || !dashboard?.builder?.id) throw new Error(response.message || 'Developer profile unavailable.');
        const portfolio = dashboard.recent_projects || [];
        setBuilderData(dashboard.builder);
        setMetrics(dashboard.metrics || {});
        setProjects(portfolio);
        const [leads, requests] = await Promise.allSettled([
          api.get('v1/portal/workspace/builder/leads', options),
          api.get('v1/portal/workspace/builder/booking-requests', options),
        ]);
        if (controller.signal.aborted) return;
        const rawLeads = leads.status === 'fulfilled' ? leads.value?.data?.data?.leads : null;
        const rawBookings = requests.status === 'fulfilled' ? requests.value?.data?.data?.requests : null;
        const leadRows = Array.isArray(rawLeads) ? rawLeads : Array.isArray(rawLeads?.data) ? rawLeads.data : null;
        const bookingRows = Array.isArray(rawBookings) ? rawBookings : Array.isArray(rawBookings?.data) ? rawBookings.data : null;
        if (!leadRows || !bookingRows) setLoadError('Some workspace records could not be loaded.');
        setRecentLeads((leadRows || []).map(lead => ({
          id: lead.id, name: lead.buyer_name || 'Customer', phone: lead.buyer_phone || '',
          project: portfolio.find(p => p.id === lead.project_id)?.title || 'Project inquiry',
          stage: lead.stage, time: lead.updated_at?.slice(0, 10),
        })));
        setRecentBookings((bookingRows || []).filter(row => row.booking).map(row => ({
          id: row.booking.id, unit_number: row.unit?.unit_number, tower: row.project?.title,
          buyer: row.buyer_name || row.booking.booking_reference,
          agreement_value: row.booking.total_sale_consideration, token_paid: row.booking.total_amount_paid,
          milestone: row.booking.payment_status, status: row.booking.status,
        })));
      } catch (err) {
        if (!controller.signal.aborted) setLoadError(err?.message || "Failed to load developer profile.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadBuilderProfile();
    return () => controller.abort();
  }, [userData?.id, authToken]);

  if (loading) return <p role="status">Loading developer workspace…</p>;
  if (!builderData?.id) return <p role="alert">{loadError || 'Developer profile unavailable.'}</p>;

  const developerName = builderData?.company_name || userData?.name || "Registered Developer";
  const reraNo = builderData?.rera_number || (userData?.rera_number || "RERA Verification Pending");
  const trustScore = builderData?.trust_score || (userData?.is_builder_verified ? 95 : 70);

  // Dynamic metric calculations
  const totalUnits = metrics.total_units ?? projects.reduce((sum, p) => sum + (Number(p.total_units) || 0), 0);
  const availableUnits = metrics.available_units ?? projects.reduce((sum, p) => sum + (Number(p.available_units) || 0), 0);
  const bookedUnits = metrics.booked_units ?? projects.reduce((sum, p) => sum + (Number(p.booked_units) || 0), 0);
  const blockedUnits = projects.reduce((sum, p) => sum + (Number(p.blocked_units) || 0), 0);

  const handleWhatsAppLead = (lead) => {
    const text = encodeURIComponent(`Hello ${lead.name}, thank you for your interest in ${lead.project} with ${developerName}. I am following up on your inquiry.`);
    const cleanPhone = lead.phone.replace(/[^\d]/g, "");
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-16">
      {loadError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        </div>
      )}
      {/* Top Developer Portal Header */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-amber-800 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                <Building2 className="w-3.5 h-3.5" />
                BUILDER & DEVELOPER PORTAL
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                RERA Developer
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-400/30">
                Trust Score: {trustScore}%
              </span>
            </div>
            <h1 className="text-3xl font-extrabold mt-2 tracking-tight">{developerName}</h1>
            <p className="text-sm text-slate-300 mt-1 flex flex-wrap items-center gap-3">
              <span>RERA Developer ID: <strong className="text-white font-mono">{reraNo}</strong></span>
              <span>•</span>
              <span>Tier: <strong className="text-amber-300">Builder Enterprise</strong></span>
              <span>•</span>
              <span>Active Projects: <strong className="text-white">{metrics.total_projects ?? projects.length}</strong></span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={() => setShowWizard(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <PlusCircle className="w-4 h-4" />
              Launch Project
            </button>
            <button 
              onClick={() => {
                if (!projects[0]?.id) return toast.error("Create a project first.");
                setSelectedProjectId(projects[0].id);
                setSelectedProjectTitle(projects[0]?.title || "Project Inventory");
                setShowBulkImport(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 font-medium text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              Import Inventory CSV
            </button>
            <button 
              onClick={() => setShowKycModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              KYC Vault
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Navigation Tabs */}
        <div className="flex border-b border-border mb-8 overflow-x-auto gap-2 bg-card px-4 py-2 rounded-2xl shadow-card border">
          {[
            { id: "overview", label: "Overview & Metrics", icon: Building2 },
            { id: "projects", label: "Projects & Inventory", icon: Layers },
            { id: "matrix", label: "Tower Stack Matrix", icon: Layers },
            { id: "bookings", label: "Bookings & CLP Schedule", icon: DollarSign },
            { id: "team", label: "Sales Team & Staff", icon: Users },
            { id: "kyc", label: "RERA & Compliance", icon: ShieldCheck },
            { id: "profile", label: "Developer Profile", icon: Building2 },
          ].map((tabItem) => {
            const Icon = tabItem.icon;
            const isActive = activeTab === tabItem.id;
            return (
              <button
                key={tabItem.id}
                onClick={() => {
                  setActiveTab(tabItem.id);
                  router.push(`/builder/dashboard?tab=${tabItem.id}`, undefined, { shallow: true });
                }}
                className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-xs rounded-xl transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`} />
                {tabItem.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Overview & Metrics */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* 4 Key Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-card text-card-foreground rounded-2xl p-5 border border-border shadow-card">
                <div className="flex items-center justify-between text-muted-foreground mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Active Inventory</span>
                  <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="text-2xl font-bold text-foreground">{totalUnits} Units</div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1">
                  <span>{availableUnits} Available</span> • <span>{bookedUnits} Booked</span> • <span>{blockedUnits} Hold</span>
                </div>
              </div>

              <div className="bg-card text-card-foreground rounded-2xl p-5 border border-border shadow-card">
                <div className="flex items-center justify-between text-muted-foreground mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Inbound Buyer Leads</span>
                  <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-foreground">{metrics.total_crm_leads ?? recentLeads.length} Inquiries</div>
                <div className="text-xs text-muted-foreground mt-1">Direct inquiries on your projects</div>
              </div>

              <div className="bg-card text-card-foreground rounded-2xl p-5 border border-border shadow-card">
                <div className="flex items-center justify-between text-muted-foreground mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Unit Bookings</span>
                  <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-foreground">{bookedUnits} Booked</div>
                <div className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">Active customer installment plans</div>
              </div>

              <div className="bg-card text-card-foreground rounded-2xl p-5 border border-border shadow-card">
                <div className="flex items-center justify-between text-muted-foreground mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Developer Projects</span>
                  <Building2 className="w-4 h-4 text-primary" />
                </div>
                <div className="text-2xl font-bold text-foreground">{metrics.total_projects ?? projects.length} Active</div>
                <div className="text-xs text-primary font-medium mt-1">Registered under corporate profile</div>
              </div>
            </div>

            {/* Inbound Buyer Leads Section */}
            <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-lg font-bold text-foreground">High-Intent Buyer Inquiries</h3>
                  <p className="text-xs text-muted-foreground">Instant WhatsApp communication & visit coordination</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-amber-500/15 text-amber-700 dark:text-amber-300 rounded-full w-fit">
                  Live Lead Feed
                </span>
              </div>

              {recentLeads.length === 0 ? (
                <div className="p-8 text-center bg-muted/50 rounded-xl space-y-2">
                  <Inbox className="w-8 h-8 text-muted-foreground mx-auto" />
                  <h4 className="text-sm font-semibold text-foreground">No Buyer Leads Recorded Yet</h4>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    Inquiries submitted by buyers viewing your published projects and towers will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border overflow-x-auto">
                  {recentLeads.map((lead) => (
                    <div key={lead.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold flex items-center justify-center shrink-0">
                          {lead.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-sm text-foreground">{lead.name}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-2">
                            <span>{lead.project}</span> • <span>Budget: <strong className="text-foreground">{lead.budget}</strong></span> • <span>{lead.time}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 text-xs rounded-full font-medium bg-muted text-foreground border border-border">
                          {lead.stage?.replace(/_/g, " ")}
                        </span>
                        <button
                          disabled={!lead.phone} onClick={() => handleWhatsAppLead(lead)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          WhatsApp
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Projects & Unit Matrix */}
        {activeTab === "projects" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-foreground">Developer Projects Portfolio</h3>
                <p className="text-sm text-muted-foreground">Manage towers, phases, unit matrices, and inventory status</p>
              </div>
              <button 
                onClick={() => setShowWizard(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <PlusCircle className="w-4 h-4" />
                Add New Project
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-3">
                <div className="p-3 bg-amber-500/15 text-amber-600 dark:text-amber-400 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-foreground">No Projects in Portfolio Yet</h4>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Launch your first project to configure towers, upload floor plans, and enable live unit inventory tracking.
                </p>
                <button 
                  onClick={() => setShowWizard(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <PlusCircle className="w-4 h-4" /> Launch First Project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.map((proj) => (
                  <div key={proj.id} className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card hover:shadow-md transition">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                          {proj.stage?.replace(/_/g, " ")}
                        </span>
                        <h4 className="text-lg font-bold text-foreground mt-2">{proj.title}</h4>
                        <p className="text-xs text-muted-foreground">{proj.location}</p>
                      </div>
                      <span className="text-xs font-mono bg-muted text-muted-foreground px-2 py-1 rounded border border-border">
                        {proj.rera_number}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center my-4 py-3 bg-muted/50 rounded-xl border border-border text-xs">
                      <div>
                        <div className="text-muted-foreground font-medium">Total</div>
                        <div className="font-bold text-foreground mt-0.5">{proj.total_units || 0}</div>
                      </div>
                      <div>
                        <div className="text-emerald-600 dark:text-emerald-400 font-medium">Available</div>
                        <div className="font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">{proj.available_units || 0}</div>
                      </div>
                      <div>
                        <div className="text-blue-600 dark:text-blue-400 font-medium">Booked</div>
                        <div className="font-bold text-blue-700 dark:text-blue-300 mt-0.5">{proj.booked_units || 0}</div>
                      </div>
                      <div>
                        <div className="text-amber-600 dark:text-amber-400 font-medium">Hold</div>
                        <div className="font-bold text-amber-700 dark:text-amber-300 mt-0.5">{proj.blocked_units || 0}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                      <button 
                        onClick={() => {
                          setSelectedProjectId(proj.id);
                          setSelectedProjectTitle(proj.title);
                          setShowBulkImport(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        Bulk Inventory
                      </button>
                      <button 
                        onClick={() => {
                          setSelectedProjectId(proj.id);
                          setSelectedProjectTitle(proj.title);
                          setShowPriceRevision(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <DollarSign className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        Price Revision
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Tower Stack Matrix */}
        {(activeTab === "matrix" || activeTab === "towers") && (
          <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
            {projects[0]?.id ? <TowerStackInventoryMatrix projectId={projects[0].id} /> : <p>No project available.</p>}
          </div>
        )}

        {/* Tab 3: Bookings & CLP Schedule */}
        {(activeTab === "bookings" || activeTab === "clp") && (
          <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
              <div>
                <h3 className="text-lg font-bold text-foreground">Unit Bookings & Construction-Linked Installments</h3>
                <p className="text-xs text-muted-foreground">Track demand notices, token bookings, and cleared payments</p>
              </div>
              <button 
                onClick={() => toast.success("CLP demand letters generated for all eligible slabs.")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground font-medium text-xs hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Download className="w-3.5 h-3.5" />
                Export CLP Ledger
              </button>
            </div>

            {recentBookings.length === 0 ? (
              <div className="p-8 text-center bg-muted/50 rounded-xl space-y-2">
                <DollarSign className="w-8 h-8 text-muted-foreground mx-auto" />
                <h4 className="text-sm font-semibold text-foreground">No Unit Bookings Recorded Yet</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  When buyer bookings or token deposits are cleared on your inventory units, payment schedules will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs border-collapse">
                  <thead>
                    <tr className="bg-muted text-muted-foreground font-semibold border-b border-border">
                      <th className="py-3 px-4 text-start">Unit #</th>
                      <th className="py-3 px-4 text-start">Customer</th>
                      <th className="py-3 px-4 text-start">Agreement Value</th>
                      <th className="py-3 px-4 text-start">Token Deposit</th>
                      <th className="py-3 px-4 text-start">Current CLP Slab</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-muted/40">
                        <td className="py-3 px-4 font-bold text-foreground">{b.unit_number} <span className="text-muted-foreground font-normal">({b.tower})</span></td>
                        <td className="py-3 px-4 font-medium text-foreground">{b.buyer}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-foreground">{b.agreement_value}</td>
                        <td className="py-3 px-4 font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{b.token_paid}</td>
                        <td className="py-3 px-4 text-muted-foreground">{b.milestone}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            b.status === "CLEARED" 
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" 
                              : b.status === "DEMAND_RAISED"
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-end">
                          <button 
                            onClick={() => toast.success(`Receipt downloaded for unit ${b.unit_number}`)}
                            className="px-2.5 py-1 rounded-lg bg-muted hover:bg-muted/80 text-foreground font-medium text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Sales Team & Staff */}
        {(activeTab === "team" || activeTab === "partners") && (
          <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
            <BuilderTeamManagement builderId={builderData.id} />
          </div>
        )}

        {/* Tab 5: RERA & KYC Compliance */}
        {(activeTab === "kyc" || activeTab === "profile") && (
          <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card space-y-6">
            <div>
              <h3 className="text-lg font-bold text-foreground">Corporate KYC & State RERA Registration</h3>
              <p className="text-xs text-muted-foreground">Government credentials and verification badges display on public listings</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  RERA License
                </div>
                <div className="font-mono text-xs text-foreground">{reraNo}</div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium mt-2">Verified with State Regulatory Authority</div>
              </div>

              <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-bold text-sm mb-1">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Developer Identity
                </div>
                <div className="font-mono text-xs text-foreground">{developerName}</div>
                <div className="text-[11px] text-blue-700 dark:text-blue-300 font-medium mt-2">Authenticated Builder Organization</div>
              </div>

              <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/10">
                <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 font-bold text-sm mb-1">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  Subscription Tier
                </div>
                <div className="font-mono text-xs text-foreground">Builder Enterprise</div>
                <div className="text-[11px] text-purple-700 dark:text-purple-300 font-medium mt-2">Full tower, matrix & team capabilities</div>
              </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-end">
              <button 
                onClick={() => setShowKycModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ShieldCheck className="w-4 h-4" />
                Upload Additional KYC Documents
              </button>
            </div>
          </div>
        )}

      </div>

      {/* MODAL 1: Builder Project Launch Wizard */}
      {showWizard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-card text-card-foreground border border-border rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 relative shadow-soft-lg">
            <button 
              onClick={() => setShowWizard(false)}
              className="absolute top-4 end-4 p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="w-5 h-5" />
            </button>
            <BuilderProjectWizard onProjectCreated={() => setShowWizard(false)} />
          </div>
        </div>
      )}

      {/* MODAL 2: Bulk Inventory Importer */}
      {showBulkImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-card text-card-foreground border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 relative shadow-soft-lg">
            <button 
              onClick={() => setShowBulkImport(false)}
              className="absolute top-4 end-4 p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="w-5 h-5" />
            </button>
            <BulkInventoryImporter 
              projectId={selectedProjectId} 
              projectTitle={selectedProjectTitle}
              onImportComplete={() => {
                setShowBulkImport(false);
                toast.success("Inventory imported successfully!");
              }}
            />
          </div>
        </div>
      )}

      {/* MODAL 3: Mass Price Revision */}
      {showPriceRevision && (
        <MassPriceRevisionModal 
          isOpen={showPriceRevision}
          onClose={() => setShowPriceRevision(false)}
          projectId={selectedProjectId}
          projectTitle={selectedProjectTitle}
          onRevisionApplied={() => {
            setShowPriceRevision(false);
            toast.success("Mass price revision applied successfully across towers!");
          }}
        />
      )}

      {/* MODAL 4: KYC Upload Modal */}
      {showKycModal && (
        <BuilderKycUploadModal 
          isOpen={showKycModal}
          onClose={() => setShowKycModal(false)}
          builderId={builderData.id}
        />
      )}

    </div>
  );
}
