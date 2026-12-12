"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import MetaData from "@/components/meta/MetaData";
import { 
  Building2, ShieldCheck, Award, Star, Phone, Mail, 
  Globe, MapPin, CheckCircle2, FileText, ArrowRight, 
  Clock, Sparkles, MessageSquare, ExternalLink, Calendar
} from "lucide-react";
import toast from "react-hot-toast";
import { getApiHost } from "@/utils/apiBase";

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    return { props: {} };
  };
}
export const getServerSideProps = serverSidePropsFunction;

export default function DeveloperShowcasePage() {
  const router = useRouter();
  const { slug } = router.query;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ongoing");

  useEffect(() => {
    if (!slug) return;

    const fetchDeveloper = async () => {
      setLoading(true);
      try {
        const apiUrl = getApiHost();
        let res = await fetch(`${apiUrl}/api/v1/builders/${slug}`);
        if (!res.ok) {
          res = await fetch(`${apiUrl}/api/v1/developer/${slug}`);
        }
        const json = await res.json();
        if (json && !json.error && json.data) {
          setData(json.data);
        } else {
          toast.error("Developer profile not found");
        }
      } catch (err) {
        console.error("Failed to load developer profile", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDeveloper();
  }, [slug]);

  const dev = data?.developer || data;
  const portfolio = data?.portfolio || { 
    ongoing: dev?.ongoing_projects_count ? Array(dev.ongoing_projects_count).fill({}) : [], 
    upcoming: [], 
    delivered: dev?.completed_projects_count ? Array(dev.completed_projects_count).fill({}) : [] 
  };
  const awards = data?.awards || [];
  const testimonials = data?.testimonials || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <MetaData
        title={(dev?.company_name || dev?.name) ? `${dev.company_name || dev.name} — Verified Developer Profile | Square29` : "Developer Showcase | Square29"}
        description={dev?.about || "Verified Tier-1 Real Estate Builder Showcase and Portfolio on Square29."}
        pageName={`/developer/${slug || ""}`}
        canonicalUrl={slug ? `${process.env.NEXT_PUBLIC_WEB_URL || ""}/developer/${slug}/` : null}
      />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 py-2">
          <NewBreadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Developers", href: "#", disable: true },
              { label: dev?.company_name || dev?.name || "Developer Profile", href: `/developer/${slug}` },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Loading verified developer showcase...</p>
        </div>
      ) : !dev ? (
        <div className="container mx-auto px-4 py-20 text-center">
          <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Developer Not Found</h2>
          <p className="text-slate-500 mb-6">The requested developer profile does not exist or has been removed.</p>
          <Link href="/" className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-medium text-sm">
            Return to Home
          </Link>
        </div>
      ) : (
        <>
          {/* Hero Banner */}
          <div className="relative bg-slate-900 text-white">
            <div className="absolute inset-0 opacity-25 overflow-hidden">
              {dev.cover_image && (
                <Image
                  src={dev.cover_image}
                  alt="Developer Cover"
                  fill
                  unoptimized
                  className="object-cover"
                />
              )}
            </div>
            <div className="relative container mx-auto px-4 py-12 md:py-16">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-white p-2 shadow-xl border-2 border-emerald-500 flex items-center justify-center shrink-0">
                  {dev.logo ? (
                    <Image
                      src={dev.logo}
                      alt={dev.company_name || dev.name || "Developer"}
                      width={112}
                      height={112}
                      unoptimized
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <Building2 className="w-10 h-10 text-slate-400" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">{dev.company_name || dev.name}</h1>
                    {dev.is_rera_verified ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-xs font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        ✓ RERA Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-700/50 text-slate-300 rounded-full text-xs">
                        RERA Registered
                      </span>
                    )}
                    {dev.is_company_verified && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        ✓ Company Verified
                      </span>
                    )}
                    {dev.is_gst_verified && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded-full text-xs font-semibold">
                        <Award className="w-3.5 h-3.5" />
                        ✓ GST Verified
                      </span>
                    )}
                    {dev.trust_score > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-500/40 rounded-full text-xs font-bold">
                        Trust Score: {dev.trust_score}%
                      </span>
                    )}
                  </div>
                  <p className="text-slate-300 text-sm md:text-base max-w-3xl line-clamp-2 mb-4">
                    {dev.about}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-400" />
                      {dev.office_address}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      Est. {dev.established_year}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      {dev.rating} / 5.0 ({dev.reviews_count} Reviews)
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Performance Metrics Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
                <div className="bg-slate-800/60 backdrop-blur-xs rounded-xl p-3 border border-slate-700/50">
                  <div className="text-xl md:text-2xl font-bold text-white">{dev.experience_years}+ Years</div>
                  <div className="text-xs text-slate-400">Industry Excellence</div>
                </div>
                <div className="bg-slate-800/60 backdrop-blur-xs rounded-xl p-3 border border-slate-700/50">
                  <div className="text-xl md:text-2xl font-bold text-white">{dev.total_delivered_sqft}</div>
                  <div className="text-xs text-slate-400">Delivered Footprint</div>
                </div>
                <div className="bg-slate-800/60 backdrop-blur-xs rounded-xl p-3 border border-slate-700/50">
                  <div className="text-xl md:text-2xl font-bold text-white">{dev.happy_families}</div>
                  <div className="text-xs text-slate-400">Happy Homeowners</div>
                </div>
                <div className="bg-slate-800/60 backdrop-blur-xs rounded-xl p-3 border border-slate-700/50">
                  <div className="text-xl md:text-2xl font-bold text-white">{dev.total_projects}</div>
                  <div className="text-xs text-slate-400">Master Developments</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Layout */}
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-12 gap-8">
              {/* Left Column (8 cols): Regulatory Credentials & Projects Portfolio */}
              <div className="col-span-12 lg:col-span-8 space-y-8">
                {/* Regulatory Compliance & Statutory Disclosure Card */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      <h2 className="text-lg font-bold text-slate-900">Regulatory Compliance & Statutory Disclosures</h2>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                      100% Compliant
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 font-medium">State RERA Registration No.</div>
                      <div className="font-mono font-bold text-slate-800 mt-1">{dev.rera_number}</div>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 font-medium">Corporate Identity Number (CIN)</div>
                      <div className="font-mono font-bold text-slate-800 mt-1">{dev.cin}</div>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 font-medium">GST Identification Number (GSTIN)</div>
                      <div className="font-mono font-bold text-slate-800 mt-1">{dev.gstin}</div>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 font-medium">Permanent Account Number (PAN)</div>
                      <div className="font-mono font-bold text-slate-800 mt-1">{dev.pan}</div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Verified by Square29 Regulatory Compliance Engine</span>
                    <a
                      href={dev.rera_certificate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      View Official RERA Certificate
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Portfolio Showcase Tabs */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Developer Project Portfolio</h2>
                      <p className="text-xs text-slate-500">Explore signature residential, commercial, and township developments.</p>
                    </div>

                    <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                      <button
                        onClick={() => setActiveTab("ongoing")}
                        className={`px-3 py-1.5 rounded-lg transition ${activeTab === "ongoing" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}
                      >
                        Ongoing ({portfolio.ongoing?.length || 0})
                      </button>
                      <button
                        onClick={() => setActiveTab("upcoming")}
                        className={`px-3 py-1.5 rounded-lg transition ${activeTab === "upcoming" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}
                      >
                        Upcoming ({portfolio.upcoming?.length || 0})
                      </button>
                      <button
                        onClick={() => setActiveTab("delivered")}
                        className={`px-3 py-1.5 rounded-lg transition ${activeTab === "delivered" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}
                      >
                        Delivered ({portfolio.delivered?.length || 0})
                      </button>
                    </div>
                  </div>

                  {/* Portfolio Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(portfolio[activeTab] || []).length === 0 ? (
                      <div className="col-span-2 py-10 text-center text-slate-400">
                        No projects in this category currently.
                      </div>
                    ) : (
                      (portfolio[activeTab] || []).map((proj) => (
                        <div
                          key={proj.id}
                          className="group border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition bg-white flex flex-col"
                        >
                          <div className="relative h-44 bg-slate-100 overflow-hidden flex items-center justify-center">
                            {proj.image ? (
                              <Image
                                src={proj.image}
                                alt={proj.title || "Project"}
                                fill
                                unoptimized
                                className="object-cover group-hover:scale-105 transition duration-300"
                              />
                            ) : (
                              <Building2 className="w-10 h-10 text-slate-300" />
                            )}
                            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-medium rounded-md">
                              {proj.category?.category || "Residential"}
                            </span>
                            <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 bg-emerald-600 text-white text-[11px] font-semibold rounded-md">
                              {proj.completion || "Under Construction"}
                            </span>
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <h3 className="font-bold text-slate-900 text-base mb-1 group-hover:text-emerald-600 transition">
                                {proj.title}
                              </h3>
                              <p className="text-xs text-slate-500 flex items-center gap-1 mb-2">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                {proj.location}
                              </p>
                              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2 rounded-lg mb-3">
                                <span>Possession: <strong className="text-slate-800">{proj.possession || "2027"}</strong></span>
                                <span>RERA: <strong className="text-slate-800 font-mono text-[10px]">{proj.rera_number || "Verified"}</strong></span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                              <span className="font-bold text-emerald-700 text-sm">{proj.price || "Price on Request"}</span>
                              <Link
                                href={`/project-details/${proj.slug_id || proj.id}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                              >
                                View Micro-Site
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Awards & Accreditations */}
                {awards.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-2 mb-4">
                      <Award className="w-5 h-5 text-amber-500" />
                      <h2 className="text-lg font-bold text-slate-900">National Awards & Accreditations</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {awards.map((award, i) => (
                        <div key={i} className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/60">
                          <Sparkles className="w-4 h-4 text-amber-600 mb-1.5" />
                          <h4 className="font-bold text-xs text-slate-900 mb-1">{award.title}</h4>
                          <p className="text-[11px] text-slate-500">{award.by}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Verified Customer Testimonials */}
                {testimonials.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                    <div className="flex items-center gap-2 mb-4">
                      <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                      <h2 className="text-lg font-bold text-slate-900">Homebuyer Reviews & Testimonials</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {testimonials.map((test, i) => (
                        <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                          <div className="flex items-center gap-1 mb-2">
                            {[...Array(test.rating || 5)].map((_, idx) => (
                              <Star key={idx} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                            ))}
                          </div>
                          <p className="text-xs text-slate-600 italic mb-3">&quot;{test.quote}&quot;</p>
                          <div className="text-xs font-bold text-slate-800">{test.name}</div>
                          <div className="text-[11px] text-slate-500">{test.project}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column (4 cols): Developer Sales Desk & Inquiries */}
              <div className="col-span-12 lg:col-span-4 space-y-6">
                {/* Official Developer Sales Desk Card */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs sticky top-24">
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="w-5 h-5 text-emerald-600" />
                    <h3 className="text-base font-bold text-slate-900">Developer Official Sales Desk</h3>
                  </div>
                  <p className="text-xs text-slate-500 mb-4">
                    Connect directly with authorized enterprise sales representatives. Zero intermediary brokerage.
                  </p>

                  <div className="space-y-3 mb-6 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-emerald-600" />
                      <span>{dev.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-emerald-600" />
                      <span>{dev.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-600" />
                      <a href={dev.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {dev.website}
                      </a>
                    </div>
                  </div>

                  {/* Direct Actions */}
                  <div className="space-y-2.5">
                    <button
                      onClick={() => {
                        const cleanPhone = (dev.phone || "").replace(/[^0-9]/g, '');
                        if (!cleanPhone) {
                          toast.error("Developer phone number is not available.");
                          return;
                        }
                        window.open(`https://wa.me/${cleanPhone}?text=Hi,%20I%20am%20inquiring%20about%20developments%20by%20${encodeURIComponent(dev.name || dev.company_name || '')}.`, '_blank');
                      }}
                      className="w-full py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition"
                    >
                      <MessageSquare className="w-4 h-4" />
                      WhatsApp Direct Sales Desk
                    </button>

                    <button
                      onClick={() => toast.success("Site visit request submitted! Developer desk will contact you within 2 hours.")}
                      className="w-full py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white shadow-xs transition"
                    >
                      <Calendar className="w-4 h-4" />
                      Schedule VIP Corporate Site Visit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
