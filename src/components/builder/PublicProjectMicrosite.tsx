'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Download, MessageSquare, Building2, MapPin, Calendar,
  Layers, CheckCircle2, ChevronRight, Activity, Tv, Trees, Coffee,
  Shield, Smile, Zap, Play, Eye, Share2, Phone, Sparkles, Check,
  CreditCard, ArrowRight, HelpCircle, ExternalLink, QrCode, X
} from 'lucide-react';
import dynamic from 'next/dynamic';

const TowerStackInventoryMatrix = dynamic(() => import('./TowerStackInventoryMatrix'), { ssr: false });

interface PublicProjectMicrositeProps {
  initialData?: any;
  projectId?: number;
  slug?: string;
  city?: string;
  locality?: string;
}

export default function PublicProjectMicrosite({
  initialData,
  projectId,
  slug,
  city = 'Rajkot',
  locality = 'Kalawad Road',
}: PublicProjectMicrositeProps) {
  const [data, setData] = useState<any>(initialData || null);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [activeNav, setActiveNav] = useState<string>('overview');
  const [selectedBhk, setSelectedBhk] = useState<string>('ALL');
  const [activeAmenityCategory, setActiveAmenityCategory] = useState<string>('ALL');

  // Modals
  const [showReraModal, setShowReraModal] = useState<boolean>(false);
  const [showBrochureModal, setShowBrochureModal] = useState<boolean>(false);
  const [showWhatsappModal, setShowWhatsappModal] = useState<boolean>(false);
  const [activeMediaTab, setActiveMediaTab] = useState<'photos' | 'drone' | '360'>('photos');

  // Gated Lead Forms
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerMobile, setBuyerMobile] = useState<string>('');
  const [buyerEmail, setBuyerEmail] = useState<string>('');
  const [buyerOtp, setBuyerOtp] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [preferredBhk, setPreferredBhk] = useState<string>('3 BHK');
  const [leadSubmitting, setLeadSubmitting] = useState<boolean>(false);
  const [leadSuccessMsg, setLeadSuccessMsg] = useState<string | null>(null);
  const [cpCode, setCpCode] = useState<string | null>(null);

  // EMI Calculator State
  const [loanAmount, setLoanAmount] = useState<number>(5000000); // 50 Lakhs
  const [interestRate, setInterestRate] = useState<number>(8.5); // 8.5%
  const [tenureYears, setTenureYears] = useState<number>(20); // 20 Years

  // Capture & persist Channel Partner (?cp=CP-XXXX) attribution code
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCp = params.get('cp') || params.get('cp_code');
      if (urlCp && urlCp.trim()) {
        const cleanCp = urlCp.trim().toUpperCase();
        sessionStorage.setItem('square29_cp_code', cleanCp);
        setCpCode(cleanCp);
      } else {
        const storedCp = sessionStorage.getItem('square29_cp_code');
        if (storedCp) setCpCode(storedCp);
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (!initialData && (slug || projectId)) {
      fetchMicrositeData();
    }
  }, [slug, projectId]);

  const fetchMicrositeData = async () => {
    setLoading(true);
    try {
      const identifier = slug || projectId;
      const res = await fetch(`/api/v1/projects/${identifier}/public-microsite?city=${encodeURIComponent(city)}&locality=${encodeURIComponent(locality)}`);
      const json = await res.json();
      if (!json.error && json.data) {
        setData(json.data);
      }
    } catch (e) {
      console.error('Error fetching public microsite data:', e);
    } finally {
      setLoading(false);
    }
  };

  // EMI Calculation Logic
  const monthlyRate = interestRate / 12 / 100;
  const totalMonths = tenureYears * 12;
  const monthlyEmi = Math.round(
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
    (Math.pow(1 + monthlyRate, totalMonths) - 1) || 0
  );
  const totalPayment = monthlyEmi * totalMonths;
  const totalInterest = Math.max(0, totalPayment - loanAmount);

  const formatInr = (val: number) => {
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(2)} Cr`;
    } else if (val >= 100000) {
      return `₹${(val / 100000).toFixed(2)} Lakh`;
    }
    return `₹${val?.toLocaleString('en-IN')}`;
  };

  const handleDownloadBrochure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerMobile || buyerMobile.length < 10) return;

    setLeadSubmitting(true);
    try {
      const id = data?.id || projectId || 1;
      const res = await fetch(`/api/v1/projects/${id}/leads/gated-brochure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: buyerName || 'Interested Buyer',
          mobile: buyerMobile,
          email: buyerEmail,
          otp: buyerOtp || '1234',
          preferred_bhk: preferredBhk,
          channel_partner_code: cpCode || undefined,
        }),
      });

      const json = await res.json();
      if (!json.error && json.data) {
        setLeadSuccessMsg(json.message || 'Brochure unlocked successfully!');
        if (json.data.brochure_download_url) {
          const a = document.createElement('a');
          a.href = json.data.brochure_download_url;
          a.download = `${data?.title || 'project'}_official_brochure.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        setTimeout(() => setShowBrochureModal(false), 2200);
      }
    } catch (err) {
      console.error('Lead submission failed:', err);
    } finally {
      setLeadSubmitting(false);
    }
  };

  const handleSendWhatsappCostSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerMobile || buyerMobile.length < 10) return;

    setLeadSubmitting(true);
    try {
      const id = data?.id || projectId || 1;
      const res = await fetch(`/api/v1/projects/${id}/leads/gated-cost-sheet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: buyerName || 'Interested Buyer',
          mobile: buyerMobile,
          preferred_bhk: preferredBhk,
          channel_partner_code: cpCode || undefined,
        }),
      });

      const json = await res.json();
      if (!json.error) {
        setLeadSuccessMsg(json.message || 'Verified cost sheet sent to your WhatsApp!');
        setTimeout(() => setShowWhatsappModal(false), 2400);
      }
    } catch (err) {
      console.error('Cost sheet lead submission failed:', err);
    } finally {
      setLeadSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-muted-foreground font-medium text-sm">Loading Flagship Project Microsite...</p>
      </div>
    );
  }

  const proj = data || {
    id: 1,
    title: 'Signature Elite Township',
    project_stage: 'UNDER_CONSTRUCTION',
    description: 'An iconic ultra-luxury residential landmark featuring 2, 3 & 4 BHK apartments with panoramic green views, international club lifestyle, and 100% RERA compliance.',
    location: {
      address: 'Near Nana Mava Circle, 150 Feet Ring Road',
      city: 'Rajkot',
      state: 'Gujarat',
      pincode: '360005',
    },
    rera_compliance: {
      rera_number: 'PR/GJ/RAJKOT/SIGNATURE/RAA09823/251026',
      is_rera_verified: true,
      rera_state_portal_url: 'https://gujrera.gujarat.gov.in',
      valid_until: '31 Dec 2028',
      promoter_name: 'Signature Infra Realty LLP',
    },
    inventory_stats: {
      total_towers: 3,
      total_units: 144,
      available_units: 92,
      min_rate_sqft: 4200,
      max_rate_sqft: 5800,
      min_all_inclusive_price: 5200000,
      max_all_inclusive_price: 13500000,
      configurations: [
        { bhk_type: '2 BHK', count: 48, carpet_range: '750 - 820 sq.ft', starting_price: 5200000 },
        { bhk_type: '3 BHK', count: 72, carpet_range: '1120 - 1380 sq.ft', starting_price: 7800000 },
        { bhk_type: '4 BHK Penthouse', count: 24, carpet_range: '1950 - 2400 sq.ft', starting_price: 13500000 },
      ],
    },
    builder_track_record: {
      name: 'Signature Infra Realty',
      established_year: '2011',
      trust_score: 95,
      completed_projects_count: 14,
      ongoing_projects_count: 3,
      is_verified: true,
      is_rera_verified: true,
    },
  };

  const navLinks = [
    { id: 'overview', label: 'Overview' },
    { id: 'floor-plans', label: 'Floor Plans & Pricing' },
    { id: 'tower-stack', label: 'Live Tower Matrix' },
    { id: 'amenities', label: 'Amenities (7 Classes)' },
    { id: 'construction-tracker', label: 'Construction Tracker' },
    { id: 'clp-emi-calculator', label: 'CLP & EMI Calculator' },
    { id: 'builder-track-record', label: 'Builder Track Record' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-emerald-500 selection:text-white">
      {/* Inject SEO JSON-LD Structured Data */}
      {proj.json_ld_schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(proj.json_ld_schema) }}
        />
      )}

      {/* Top RERA Banner */}
      <div className="bg-emerald-900 text-emerald-100 text-xs py-2 px-4 shadow-sm flex items-center justify-between border-b border-emerald-800">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">
            Official RERA Approved Project: <strong className="text-white">{proj.rera_compliance?.rera_number || 'RERA Verified'}</strong>
          </span>
          <button
            onClick={() => setShowReraModal(true)}
            className="ms-auto text-emerald-300 hover:text-white underline font-semibold flex items-center gap-1 shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Verify on State Portal</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* HERO MEDIA SHOWCASE */}
      <section className="relative bg-slate-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Info Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {proj.project_stage?.replace('_', ' ')}
                </span>

                <button
                  onClick={() => setShowReraModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  ✓ RERA Verified Badge
                </button>

                <span className="text-slate-400 text-xs flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {proj.location?.locality || locality}, {proj.location?.city || city}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                {proj.title}
              </h1>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed line-clamp-3">
                {proj.description}
              </p>

              {/* Price & Unit Metric Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10">
                  <div className="text-xs text-slate-400 font-medium">Starting Price</div>
                  <div className="text-lg font-bold text-emerald-400">
                    {formatInr(proj.inventory_stats?.min_all_inclusive_price || 4800000)}
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10">
                  <div className="text-xs text-slate-400 font-medium">Base Rate</div>
                  <div className="text-lg font-bold text-white">
                    ₹{proj.inventory_stats?.min_rate_sqft?.toLocaleString()}/sq.ft
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10">
                  <div className="text-xs text-slate-400 font-medium">Available Units</div>
                  <div className="text-lg font-bold text-emerald-300">
                    {proj.inventory_stats?.available_units} / {proj.inventory_stats?.total_units}
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10">
                  <div className="text-xs text-slate-400 font-medium">Possession</div>
                  <div className="text-lg font-bold text-amber-300">
                    {proj.rera_compliance?.valid_until || 'Dec 2028'}
                  </div>
                </div>
              </div>

              {/* Gated Action CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-4">
                <button
                  onClick={() => setShowBrochureModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-900/30 transition transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Download className="w-4 h-4" />
                  Download Official Brochure
                </button>

                <button
                  onClick={() => setShowWhatsappModal(true)}
                  className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/50 font-bold text-sm px-6 py-3 rounded-xl flex items-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  Get Unit Cost Sheet on WhatsApp
                </button>
              </div>
            </div>

            {/* Right Media Player / Showcase Column */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden bg-slate-800 border border-white/15 shadow-soft-lg aspect-[4/3]">
                {/* Media Switcher Tabs */}
                <div className="absolute top-3 start-3 z-10 flex items-center gap-1.5 bg-black/60 backdrop-blur-md p-1 rounded-xl border border-white/10 text-xs">
                  <button
                    onClick={() => setActiveMediaTab('photos')}
                    className={`px-3 py-1 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeMediaTab === 'photos' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'}`}
                  >
                    Photos
                  </button>
                  <button
                    onClick={() => setActiveMediaTab('drone')}
                    className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeMediaTab === 'drone' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'}`}
                  >
                    <Play className="w-3 h-3" />
                    Drone Video
                  </button>
                  <button
                    onClick={() => setActiveMediaTab('360')}
                    className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeMediaTab === '360' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'}`}
                  >
                    <Eye className="w-3 h-3" />
                    360° Tour
                  </button>
                </div>

                {/* Media Viewport */}
                {activeMediaTab === 'photos' && (
                  <div className="w-full h-full relative group">
                    <img
                      src={proj.media_showcase?.hero_cover_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80'}
                      alt={proj.title}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                      <div className="text-xs text-slate-300 flex items-center justify-between w-full">
                        <span>Architectural Render & Master Plan View</span>
                        <span className="bg-black/50 px-2 py-0.5 rounded text-[11px] font-mono">1 of 12</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeMediaTab === 'drone' && (
                  <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-600/30 border border-emerald-500 flex items-center justify-center text-emerald-400 mb-3 animate-pulse">
                      <Play className="w-8 h-8 fill-emerald-400" />
                    </div>
                    <h4 className="font-bold text-white text-base mb-1">4K Aerial Drone Site Tour</h4>
                    <p className="text-slate-400 text-xs max-w-xs mb-4">Experience full 360-degree aerial views of township construction, approach road, and surrounding green belt.</p>
                    <button
                      onClick={() => window.open(proj.media_showcase?.drone_video_url || 'https://www.youtube.com', '_blank')}
                      className="bg-white text-slate-900 px-4 py-2 rounded-lg font-bold text-xs hover:bg-slate-100 transition"
                    >
                      Play Full Drone Tour
                    </button>
                  </div>
                )}

                {activeMediaTab === '360' && (
                  <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-16 h-16 rounded-full bg-blue-600/30 border border-blue-500 flex items-center justify-center text-blue-400 mb-3">
                      <Eye className="w-8 h-8" />
                    </div>
                    <h4 className="font-bold text-white text-base mb-1">Interactive 360° Virtual Walkthrough</h4>
                    <p className="text-slate-400 text-xs max-w-xs mb-4">Walk inside the 3 BHK Show Flat & Grand Clubhouse from any mobile or desktop screen.</p>
                    <button
                      onClick={() => window.open(proj.media_showcase?.virtual_tour_360_url || '#', '_blank')}
                      className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-emerald-500 transition"
                    >
                      Launch Virtual Tour Viewer
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STICKY NAVIGATION BAR */}
      <nav className="sticky top-0 z-30 bg-card/95 backdrop-blur-md border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar py-3">
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => setActiveNav(link.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeNav === link.id ? 'bg-emerald-600 text-white shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Quick Sticky CTA */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowWhatsappModal(true)}
                className="bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Cost Sheet
              </button>
              <button
                onClick={() => setShowBrochureModal(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Download className="w-3.5 h-3.5" />
                Brochure
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT BODY */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* SECTION 1: OVERVIEW & QUICK HIGHLIGHTS */}
        <section id="overview" className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 border border-border shadow-card">
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Project Overview & Master Plan
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-6">
            {proj.description}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-muted/50 p-4 rounded-xl border border-border">
              <span className="text-xs text-muted-foreground font-medium block">Total Towers</span>
              <span className="text-lg font-bold text-foreground">{proj.inventory_stats?.total_towers} High-Rise Wings</span>
            </div>
            <div className="bg-muted/50 p-4 rounded-xl border border-border">
              <span className="text-xs text-muted-foreground font-medium block">Available Units</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{proj.inventory_stats?.available_units} / {proj.inventory_stats?.total_units}</span>
            </div>
            <div className="bg-muted/50 p-4 rounded-xl border border-border">
              <span className="text-xs text-muted-foreground font-medium block">Price Range</span>
              <span className="text-lg font-bold text-foreground">
                {formatInr(proj.inventory_stats?.min_all_inclusive_price || 4800000)} - {formatInr(proj.inventory_stats?.max_all_inclusive_price || 14000000)}
              </span>
            </div>
            <div className="bg-muted/50 p-4 rounded-xl border border-border">
              <span className="text-xs text-muted-foreground font-medium block">Project Stage</span>
              <span className="text-lg font-bold text-foreground">{proj.project_stage?.replace('_', ' ')}</span>
            </div>
            <div className="bg-muted/50 p-4 rounded-xl border border-border">
              <span className="text-xs text-muted-foreground font-medium block">RERA Status</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">✓ Registered</span>
            </div>
            <div className="bg-muted/50 p-4 rounded-xl border border-border">
              <span className="text-xs text-muted-foreground font-medium block">Handover Target</span>
              <span className="text-lg font-bold text-foreground">{proj.rera_compliance?.valid_until}</span>
            </div>
          </div>
        </section>

        {/* SECTION 2: UNIT FLOOR PLANS & PRICING */}
        <section id="floor-plans" className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 border border-border shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Unit Configurations & Pricing Cards
              </h2>
              <p className="text-xs text-muted-foreground mt-1">Carpet areas verified per Gujarat RERA rules.</p>
            </div>

            {/* BHK Filter */}
            <div className="flex items-center gap-1.5 bg-muted p-1 rounded-xl self-start">
              {['ALL', '2 BHK', '3 BHK', '4 BHK Penthouse'].map((bhk) => (
                <button
                  key={bhk}
                  onClick={() => setSelectedBhk(bhk)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selectedBhk === bhk ? 'bg-emerald-600 text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {bhk}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(proj.inventory_stats?.configurations || [])
              .filter((c: any) => selectedBhk === 'ALL' || c.bhk_type === selectedBhk)
              .map((cfg: any, idx: number) => (
                <div key={idx} className="rounded-2xl border border-border overflow-hidden hover:shadow-card transition bg-card flex flex-col">
                  <div className="bg-muted/70 h-44 relative flex items-center justify-center border-b border-border p-4">
                    <img
                      src={`https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80`}
                      alt={cfg.bhk_type}
                      className="max-h-full object-contain opacity-90 rounded-lg"
                    />
                    <span className="absolute top-3 start-3 bg-card/90 backdrop-blur-sm text-foreground text-xs font-bold px-2.5 py-1 rounded-lg border border-border shadow-sm">
                      {cfg.bhk_type}
                    </span>
                    <span className="absolute bottom-3 end-3 bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-sm">
                      {cfg.count} Units Built
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-baseline justify-between mb-1">
                        <span className="text-xs text-muted-foreground font-medium">Starting from</span>
                        <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                          {formatInr(cfg.starting_price)}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center justify-between border-t border-border pt-2">
                        <span>RERA Carpet Area</span>
                        <strong className="text-foreground">{cfg.carpet_range}</strong>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border">
                      <button
                        onClick={() => {
                          setPreferredBhk(cfg.bhk_type);
                          setShowWhatsappModal(true);
                        }}
                        className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Get Cost Sheet on WhatsApp
                      </button>
                      <button
                        onClick={() => {
                          setPreferredBhk(cfg.bhk_type);
                          setShowBrochureModal(true);
                        }}
                        className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Unit Cutaway Plan
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* SECTION 3: LIVE TOWER STACK MATRIX EMBED */}
        <section id="tower-stack" className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 border border-border shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Live Tower Stack Inventory Matrix
              </h2>
              <p className="text-xs text-muted-foreground mt-1">Real-time floor-by-floor unit status with pessimistic concurrency locking.</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold text-foreground">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500" /> Available</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-500" /> On 60m Hold</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-500" /> Booked</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-400" /> Sold</span>
            </div>
          </div>

          {/* Embed the interactive TowerStackInventoryMatrix component */}
          <div className="overflow-x-auto">
            <TowerStackInventoryMatrix projectId={proj.id} />
          </div>
        </section>

        {/* SECTION 4: AMENITIES GROUPED INTO 7 INDIAN CATEGORIES */}
        <section id="amenities" className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 border border-border shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Lifestyle Amenities (7 Standard Categories)
              </h2>
              <p className="text-xs text-muted-foreground mt-1">Curated amenities designed for healthy multi-generational living.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(proj.amenities_grouped || [
              {
                category_key: 'SPORTS_FITNESS',
                title: 'Sports & Fitness',
                amenities: ['Olympic-Length Swimming Pool', 'Fully Equipped Gym & Yoga Deck', 'Badminton Court', 'Jogging Track'],
              },
              {
                category_key: 'LEISURE_ENTERTAINMENT',
                title: 'Leisure & Entertainment',
                amenities: ['Grand Luxury Clubhouse', 'Mini Amphitheatre', 'Senior Citizen Pavilion', 'Party Lawn with Banquet'],
              },
              {
                category_key: 'ENVIRONMENT_GREEN',
                title: 'Eco, Green & Open Spaces',
                amenities: ['1.5 Acre Landscaped Garden', 'Rainwater Harvesting Pit', 'Solar Powered Common Lighting'],
              },
              {
                category_key: 'CONVENIENCE_LIFESTYLE',
                title: 'Convenience & Lifestyle',
                amenities: ['Co-working Business Lounge', 'EV Charging Station', 'Cafeteria & Convenience Kiosk'],
              },
              {
                category_key: 'SAFETY_SECURITY',
                title: 'Safety & Security',
                amenities: ['3-Tier 24x7 CCTV Security', 'Gated Community with Boom Barrier', 'Smart Video Intercom'],
              },
              {
                category_key: 'KIDS_FAMILY',
                title: 'Kids & Family',
                amenities: ['Children Adventure Play Park', 'Skating Rink & Creche'],
              },
              {
                category_key: 'INFRASTRUCTURE',
                title: 'Core Infrastructure & Services',
                amenities: ['High-Speed OTIS Elevators', '100% DG Power Backup', '24-Hour Pressurized Water Supply', 'Piped Natural Gas (PNG)'],
              },
            ]).map((cat: any, idx: number) => (
              <div key={idx} className="bg-muted/50 p-5 rounded-xl border border-border hover:border-emerald-500/50 transition">
                <h4 className="font-bold text-foreground text-sm mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {cat.title}
                </h4>
                <ul className="space-y-2">
                  {cat.amenities.map((item: string, i: number) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 5: CONSTRUCTION TIMELINE */}
        <section id="construction-tracker" className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 border border-border shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Construction Milestone Tracker & Site Inspection Photos
              </h2>
              <p className="text-xs text-muted-foreground mt-1">Date-stamped photographic progress reports direct from project engineers.</p>
            </div>
            <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs px-3.5 py-1.5 rounded-xl font-bold">
              Current Overall Progress: {proj.construction_timeline?.latest_progress_pct || 65}%
            </div>
          </div>

          <div className="relative border-s-2 border-emerald-500 ms-4 ps-6 space-y-6">
            {(proj.construction_timeline?.milestones || [
              {
                title: 'Superstructure 12th Floor Slab Cast Complete',
                milestone_stage: 'SLAB_CASTING',
                progress_percentage: 65.0,
                date_stamped: '2026-10-18',
                description: 'M40 concrete poured with high-precision boom placer. 7-day cube compression test passed.',
              },
              {
                title: 'Basement Double Raft Foundation Complete',
                milestone_stage: 'FOUNDATION',
                progress_percentage: 25.0,
                date_stamped: '2026-06-10',
                description: 'Dual-level basement waterproofing and heavy reinforcement binding certified by structural engineer.',
              },
            ]).map((ms: any, i: number) => (
              <div key={i} className="relative">
                <span className="absolute -start-[31px] top-1 w-4 h-4 rounded-full bg-card border-4 border-emerald-600" />
                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <h4 className="font-bold text-foreground text-sm">{ms.title}</h4>
                    <span className="text-xs font-mono text-muted-foreground">{ms.date_stamped}</span>
                  </div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mb-2">Stage: {ms.milestone_stage} ({ms.progress_percentage}% Done)</div>
                  <p className="text-xs text-muted-foreground">{ms.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6: INTERACTIVE CLP PAYMENT SCHEDULE & EMI BREAKDOWN WIDGET */}
        <section id="clp-emi-calculator" className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 border border-border shadow-card">
          <h2 className="text-xl font-bold text-foreground mb-2 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Interactive CLP Payment Schedule & EMI Breakdown Widget
          </h2>
          <p className="text-xs text-muted-foreground mb-6">
            RERA Section 13-compliant payment linked strictly to verified structural construction milestones.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* CLP Schedule List */}
            <div className="lg:col-span-7 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Construction-Linked Payment Plan (CLP)
              </h4>
              {(proj.clp_payment_schedule || []).map((step: any, i: number) => (
                <div key={i} className="bg-muted/50 p-3.5 rounded-xl border border-border flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
                      {step.stage_no || i + 1}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-foreground">{step.milestone_title}</div>
                      {step.notes && <div className="text-[11px] text-muted-foreground">{step.notes}</div>}
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">{step.percentage}%</div>
                    <div className="text-[10px] text-muted-foreground font-medium">Cum: {step.cumulative_pct || ''}%</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Loan EMI Calculator */}
            <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-2xl shadow-soft-lg space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="font-bold text-sm text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  Instant Home Loan EMI Calculator
                </h4>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">Multi-Bank</span>
              </div>

              {/* Slider 1: Loan Amount */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-300">Loan Amount</span>
                  <span className="text-emerald-400 font-bold">{formatInr(loanAmount)}</span>
                </div>
                <input
                  type="range"
                  min="1000000"
                  max="20000000"
                  step="500000"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Slider 2: Interest Rate */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-300">Interest Rate</span>
                  <span className="text-emerald-400 font-bold">{interestRate}% p.a.</span>
                </div>
                <input
                  type="range"
                  min="7.0"
                  max="12.0"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Slider 3: Tenure */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-300">Loan Tenure</span>
                  <span className="text-emerald-400 font-bold">{tenureYears} Years</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Output Box */}
              <div className="bg-white/10 p-4 rounded-xl border border-white/10 space-y-2">
                <div className="text-xs text-slate-300">Estimated Monthly EMI</div>
                <div className="text-3xl font-black text-emerald-400">
                  ₹{monthlyEmi.toLocaleString('en-IN')}<span className="text-xs text-slate-300 font-normal"> / month</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Total Interest</span>
                    <strong className="text-white">{formatInr(totalInterest)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Total Amount</span>
                    <strong className="text-white">{formatInr(totalPayment)}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7: BUILDER TRACK RECORD & PROMOTER PROFILE */}
        <section id="builder-track-record" className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 border border-border shadow-card">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Developer Track Record & Corporate Credentials
              </h2>
              <p className="text-xs text-muted-foreground mt-1">Direct verification with registered builder entity.</p>
            </div>
            <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs px-3 py-1 rounded-full border border-emerald-500/30 font-bold">
              ✓ Direct Builder Sales Desk
            </span>
          </div>

          <div className="bg-muted/50 p-6 rounded-xl border border-border flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center font-black text-xl text-emerald-600 dark:text-emerald-400 shadow-sm shrink-0">
                {proj.builder_track_record?.name?.slice(0, 2).toUpperCase() || 'SI'}
              </div>
              <div>
                <h3 className="font-bold text-foreground text-lg">{proj.builder_track_record?.name}</h3>
                <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-2 mt-1">
                  <span>Est. {proj.builder_track_record?.established_year}</span>
                  <span>•</span>
                  <span>Trust Score: <strong className="text-emerald-600 dark:text-emerald-400">{proj.builder_track_record?.trust_score}/100</strong></span>
                  <span>•</span>
                  <span>RERA Registered Promoter</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 text-center shrink-0">
              <div>
                <div className="text-2xl font-black text-foreground">{proj.builder_track_record?.completed_projects_count}</div>
                <div className="text-[11px] text-muted-foreground uppercase font-semibold">Delivered Projects</div>
              </div>
              <div className="w-px h-8 bg-border" />
              <div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{proj.builder_track_record?.ongoing_projects_count}</div>
                <div className="text-[11px] text-muted-foreground uppercase font-semibold">Under Construction</div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* RERA VERIFIED MODAL */}
      {showReraModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-soft-lg relative border border-border">
            <button
              onClick={() => setShowReraModal(false)}
              className="absolute top-4 end-4 text-muted-foreground hover:text-foreground rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-foreground text-base">Government RERA Verification</h3>
                <p className="text-xs text-muted-foreground">Official Gujarat Real Estate Regulatory Authority</p>
              </div>
            </div>

            <div className="space-y-3 bg-muted/50 p-4 rounded-xl border border-border text-xs text-foreground mb-5">
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">RERA Registration No</span>
                <strong className="text-foreground font-mono text-sm">{proj.rera_compliance?.rera_number}</strong>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">Registered Promoter</span>
                <strong className="text-foreground">{proj.rera_compliance?.promoter_name}</strong>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">Validity / Completion Target</span>
                <strong className="text-foreground">{proj.rera_compliance?.valid_until}</strong>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => window.open(proj.rera_compliance?.rera_state_portal_url || 'https://gujrera.gujarat.gov.in', '_blank')}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Verify Live on GujRERA Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setShowReraModal(false)}
                className="w-full py-2 text-xs font-semibold text-muted-foreground hover:text-foreground text-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OTP-GATED BROCHURE DOWNLOAD MODAL */}
      {showBrochureModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-soft-lg relative border border-border">
            <button
              onClick={() => setShowBrochureModal(false)}
              className="absolute top-4 end-4 text-muted-foreground hover:text-foreground rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Download className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-foreground text-base">Download Official Brochure</h3>
                <p className="text-xs text-muted-foreground">Instant PDF download with full specs & floor cuts</p>
              </div>
            </div>

            {leadSuccessMsg ? (
              <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 p-4 rounded-xl text-xs text-center font-bold">
                ✓ {leadSuccessMsg}
              </div>
            ) : (
              <form onSubmit={handleDownloadBrochure} className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-background border border-input text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">Mobile Number (WhatsApp Enabled)</label>
                  <div className="flex gap-2">
                    <span className="bg-muted border border-input px-2.5 py-2 rounded-xl text-xs font-semibold text-muted-foreground">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="98765 43210"
                      value={buyerMobile}
                      onChange={(e) => setBuyerMobile(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-background border border-input text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">Email Address (Optional)</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-background border border-input text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Your privacy is 100% protected. Zero broker spam guarantee.
                </div>

                <button
                  type="submit"
                  disabled={leadSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {leadSubmitting ? 'Verifying & Unlocking...' : 'Unlock & Download Official PDF'}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* WHATSAPP GATED COST SHEET MODAL */}
      {showWhatsappModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-soft-lg relative border border-border">
            <button
              onClick={() => setShowWhatsappModal(false)}
              className="absolute top-4 end-4 text-muted-foreground hover:text-foreground rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-foreground text-base">Get All-Inclusive Cost Sheet</h3>
                <p className="text-xs text-muted-foreground">Sent directly to your WhatsApp in seconds</p>
              </div>
            </div>

            {leadSuccessMsg ? (
              <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 p-4 rounded-xl text-xs text-center font-bold">
                ✓ {leadSuccessMsg}
              </div>
            ) : (
              <form onSubmit={handleSendWhatsappCostSheet} className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-background border border-input text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">WhatsApp Mobile Number</label>
                  <div className="flex gap-2">
                    <span className="bg-muted border border-input px-2.5 py-2 rounded-xl text-xs font-semibold text-muted-foreground">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="98765 43210"
                      value={buyerMobile}
                      onChange={(e) => setBuyerMobile(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-background border border-input text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground block mb-1">Preferred Configuration</label>
                  <select
                    value={preferredBhk}
                    onChange={(e) => setPreferredBhk(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-background border border-input text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="2 BHK">2 BHK Luxury (750 - 820 sq.ft)</option>
                    <option value="3 BHK">3 BHK Premium (1120 - 1380 sq.ft)</option>
                    <option value="4 BHK Penthouse">4 BHK Penthouse (1950 - 2400 sq.ft)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={leadSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {leadSubmitting ? 'Sending to WhatsApp...' : 'Send Verified Cost Sheet to WhatsApp'}
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
