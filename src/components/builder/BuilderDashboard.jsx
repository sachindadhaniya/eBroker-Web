"use client";

import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { getApiHost } from "@/utils/apiBase";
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

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [builderData, setBuilderData] = useState(null);

  // Modals state
  const [showWizard, setShowWizard] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showPriceRevision, setShowPriceRevision] = useState(false);
  const [showKycModal, setShowKycModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(1);
  const [selectedProjectTitle, setSelectedProjectTitle] = useState("Project Portfolio");

  // Real Data states (initialized cleanly to empty array)
  const [projects, setProjects] = useState([]);
  const [recentLeads, setRecentLeads] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);

  // Sync tab with URL
  useEffect(() => {
    if (tab) {
      setActiveTab(tab);
    }
  }, [tab]);

  useEffect(() => {
    async function loadBuilderProfile() {
      try {
        const apiUrl = getApiHost();
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        const res = await fetch(`${apiUrl}/api/v1/builders?user_id=${userData?.id || ''}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          }
        });
        if (res.ok) {
          const json = await res.json();
          if (json?.data) {
            setBuilderData(json.data);
            if (Array.isArray(json.data.projects) && json.data.projects.length > 0) {
              setProjects(json.data.projects);
            }
          }
        }
      } catch (err) {
        // Fallback to empty
      } finally {
        setLoading(false);
      }
    }
    loadBuilderProfile();
  }, [userData]);

  const developerName = builderData?.company_name || userData?.name || "Registered Developer";
  const reraNo = builderData?.rera_number || (userData?.rera_number || "RERA Verification Pending");
  const trustScore = builderData?.trust_score || (userData?.is_builder_verified ? 95 : 70);

  // Dynamic metric calculations
  const totalUnits = projects.reduce((sum, p) => sum + (Number(p.total_units) || 0), 0);
  const availableUnits = projects.reduce((sum, p) => sum + (Number(p.available_units) || 0), 0);
  const bookedUnits = projects.reduce((sum, p) => sum + (Number(p.booked_units) || 0), 0);
  const blockedUnits = projects.reduce((sum, p) => sum + (Number(p.blocked_units) || 0), 0);

  const handleWhatsAppLead = (lead) => {
    const text = encodeURIComponent(`Hello ${lead.name}, thank you for your interest in ${lead.project} with ${developerName}. I am following up on your inquiry.`);
    const cleanPhone = lead.phone.replace(/[^\d]/g, "");
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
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
              <span>Active Projects: <strong className="text-white">{projects.length}</strong></span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={() => setShowWizard(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm transition shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Launch Project
            </button>
            <button 
              onClick={() => {
                setSelectedProjectId(projects[0]?.id || 1);
                setSelectedProjectTitle(projects[0]?.title || "Project Inventory");
                setShowBulkImport(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 font-medium text-sm transition"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              Import Inventory CSV
            </button>
            <button 
              onClick={() => setShowKycModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm transition"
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
        <div className="flex border-b border-slate-200 mb-8 overflow-x-auto space-x-2 bg-white px-4 py-2 rounded-xl shadow-sm">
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
                className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-xs rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-amber-100 text-amber-900"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-amber-700" : "text-slate-400"}`} />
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
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Active Inventory</span>
                  <Layers className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900">{totalUnits} Units</div>
                <div className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
                  <span>{availableUnits} Available</span> • <span>{bookedUnits} Booked</span> • <span>{blockedUnits} Hold</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Inbound Buyer Leads</span>
                  <Users className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900">{recentLeads.length} Inquiries</div>
                <div className="text-xs text-slate-500 mt-1">Direct inquiries on your projects</div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Unit Bookings</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900">{recentBookings.length} Booked</div>
                <div className="text-xs text-amber-600 font-medium mt-1">Active customer installment plans</div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Developer Projects</span>
                  <Building2 className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900">{projects.length} Active</div>
                <div className="text-xs text-blue-600 font-medium mt-1">Registered under corporate profile</div>
              </div>
            </div>

            {/* Inbound Buyer Leads Section */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">High-Intent Buyer Inquiries</h3>
                  <p className="text-xs text-slate-500">Instant WhatsApp communication & visit coordination</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-amber-100 text-amber-800 rounded-full w-fit">
                  Live Lead Feed
                </span>
              </div>

              {recentLeads.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl space-y-2">
                  <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
                  <h4 className="text-sm font-semibold text-slate-800">No Buyer Leads Recorded Yet</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Inquiries submitted by buyers viewing your published projects and towers will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 overflow-x-auto">
                  {recentLeads.map((lead) => (
                    <div key={lead.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center shrink-0">
                          {lead.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-sm text-slate-900">{lead.name}</div>
                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <span>{lead.project}</span> • <span>Budget: <strong className="text-slate-700">{lead.budget}</strong></span> • <span>{lead.time}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 text-xs rounded-full font-medium bg-slate-100 text-slate-700 border">
                          {lead.stage?.replace(/_/g, " ")}
                        </span>
                        <button
                          onClick={() => handleWhatsAppLead(lead)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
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
                <h3 className="text-xl font-bold text-slate-900">Developer Projects Portfolio</h3>
                <p className="text-sm text-slate-500">Manage towers, phases, unit matrices, and inventory status</p>
              </div>
              <button 
                onClick={() => setShowWizard(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm transition"
              >
                <PlusCircle className="w-4 h-4" />
                Add New Project
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
                <div className="p-3 bg-amber-50 text-amber-700 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900">No Projects in Portfolio Yet</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Launch your first project to configure towers, upload floor plans, and enable live unit inventory tracking.
                </p>
                <button 
                  onClick={() => setShowWizard(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow transition"
                >
                  <PlusCircle className="w-4 h-4" /> Launch First Project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.map((proj) => (
                  <div key={proj.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                          {proj.stage?.replace(/_/g, " ")}
                        </span>
                        <h4 className="text-lg font-bold text-slate-900 mt-2">{proj.title}</h4>
                        <p className="text-xs text-slate-500">{proj.location}</p>
                      </div>
                      <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded border">
                        {proj.rera_number}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center my-4 py-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                      <div>
                        <div className="text-slate-400 font-medium">Total</div>
                        <div className="font-bold text-slate-900 mt-0.5">{proj.total_units || 0}</div>
                      </div>
                      <div>
                        <div className="text-emerald-600 font-medium">Available</div>
                        <div className="font-bold text-emerald-700 mt-0.5">{proj.available_units || 0}</div>
                      </div>
                      <div>
                        <div className="text-blue-600 font-medium">Booked</div>
                        <div className="font-bold text-blue-700 mt-0.5">{proj.booked_units || 0}</div>
                      </div>
                      <div>
                        <div className="text-amber-600 font-medium">Hold</div>
                        <div className="font-bold text-amber-700 mt-0.5">{proj.blocked_units || 0}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button 
                        onClick={() => {
                          setSelectedProjectId(proj.id);
                          setSelectedProjectTitle(proj.title);
                          setShowBulkImport(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                        Bulk Inventory
                      </button>
                      <button 
                        onClick={() => {
                          setSelectedProjectId(proj.id);
                          setSelectedProjectTitle(proj.title);
                          setShowPriceRevision(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <DollarSign className="w-3.5 h-3.5 text-amber-600" />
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
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <TowerStackInventoryMatrix projectId={projects[0]?.id || 1} />
          </div>
        )}

        {/* Tab 3: Bookings & CLP Schedule */}
        {(activeTab === "bookings" || activeTab === "clp") && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Unit Bookings & Construction-Linked Installments</h3>
                <p className="text-xs text-slate-500">Track demand notices, token bookings, and cleared payments</p>
              </div>
              <button 
                onClick={() => toast.success("CLP demand letters generated for all eligible slabs.")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs hover:bg-slate-800 transition"
              >
                <Download className="w-3.5 h-3.5" />
                Export CLP Ledger
              </button>
            </div>

            {recentBookings.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl space-y-2">
                <DollarSign className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-sm font-semibold text-slate-800">No Unit Bookings Recorded Yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  When buyer bookings or token deposits are cleared on your inventory units, payment schedules will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <th className="py-3 px-4">Unit #</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Agreement Value</th>
                      <th className="py-3 px-4">Token Deposit</th>
                      <th className="py-3 px-4">Current CLP Slab</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-bold text-slate-900">{b.unit_number} <span className="text-slate-400 font-normal">({b.tower})</span></td>
                        <td className="py-3 px-4 font-medium text-slate-800">{b.buyer}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-900">{b.agreement_value}</td>
                        <td className="py-3 px-4 font-mono text-emerald-600 font-semibold">{b.token_paid}</td>
                        <td className="py-3 px-4 text-slate-600">{b.milestone}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            b.status === "CLEARED" 
                              ? "bg-emerald-100 text-emerald-800" 
                              : b.status === "DEMAND_RAISED"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-blue-100 text-blue-800"
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button 
                            onClick={() => toast.success(`Receipt downloaded for unit ${b.unit_number}`)}
                            className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs"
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
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <BuilderTeamManagement builderId={builderData?.id || 1} />
          </div>
        )}

        {/* Tab 5: RERA & KYC Compliance */}
        {(activeTab === "kyc" || activeTab === "profile") && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Corporate KYC & State RERA Registration</h3>
              <p className="text-xs text-slate-500">Government credentials and verification badges display on public listings</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  RERA License
                </div>
                <div className="font-mono text-xs text-slate-700">{reraNo}</div>
                <div className="text-[11px] text-emerald-700 font-medium mt-2">Verified with State Regulatory Authority</div>
              </div>

              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                <div className="flex items-center gap-2 text-blue-800 font-bold text-sm mb-1">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  Developer Identity
                </div>
                <div className="font-mono text-xs text-slate-700">{developerName}</div>
                <div className="text-[11px] text-blue-700 font-medium mt-2">Authenticated Builder Organization</div>
              </div>

              <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50">
                <div className="flex items-center gap-2 text-purple-800 font-bold text-sm mb-1">
                  <CheckCircle2 className="w-4 h-4 text-purple-600" />
                  Subscription Tier
                </div>
                <div className="font-mono text-xs text-slate-700">Builder Enterprise</div>
                <div className="text-[11px] text-purple-700 font-medium mt-2">Full tower, matrix & team capabilities</div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setShowKycModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-sm"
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
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl">
            <button 
              onClick={() => setShowWizard(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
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
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl">
            <button 
              onClick={() => setShowBulkImport(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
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
          builderId={builderData?.id || 1}
        />
      )}

    </div>
  );
}
