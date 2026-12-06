"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import { getSocietyProfileApi } from "@/api/apiRoutes";
import { useTranslation } from "@/components/context/TranslationContext";
import { 
  BiBuilding,
  BiBuildingHouse, 
  BiCalendar, 
  BiCheckCircle, 
  BiChevronRight, 
  BiGridAlt, 
  BiMap, 
  BiNavigation, 
  BiShieldQuarter 
} from "react-icons/bi";
import { IoCheckmarkCircleOutline, IoLocationOutline } from "react-icons/io5";

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    return { props: {} };
  };
}
export const getServerSideProps = serverSidePropsFunction;

export default function SocietyProfilePage() {
  const router = useRouter();
  const { slug, lang } = router.query;
  const t = useTranslation();
  const currentLang = typeof lang === "string" ? lang : "en";

  const [society, setSociety] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!slug) return;

    setLoading(true);
    getSocietyProfileApi(slug)
      .then((res) => {
        if (res && res.data) {
          setSociety(res.data);
        } else {
          setError("Society not found.");
        }
      })
      .catch((err) => {
        setError(err?.response?.data?.message || "Failed to load society profile.");
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div className="container py-20 text-center min-h-[60vh] flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-500 font-medium">Loading society directory & listings...</p>
        </div>
      </Layout>
    );
  }

  if (error || !society) {
    return (
      <Layout>
        <div className="container py-20 text-center min-h-[60vh] flex flex-col items-center justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Society Not Found</h2>
          <p className="text-gray-500 mb-6">{error || "The requested society profile does not exist."}</p>
          <Link href={`/?lang=${currentLang}`} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors">
            Return to Marketplace
          </Link>
        </div>
      </Layout>
    );
  }

  const activeListings = society.active_listings || [];
  const filteredListings = activeTab === "all" 
    ? activeListings 
    : activeListings.filter((item) => (activeTab === "sale" ? item.propery_type === "Sell" : item.propery_type === "Rent"));

  return (
    <Layout>
      <MetaData
        title={society?.name ? `${society.name} - Resale, Rent & Society Profile | Square29` : "Society Profile | Square29"}
        description={
          society?.name
            ? `Explore properties in ${society.name}${society.locality?.name ? `, ${society.locality.name}` : ""}${society.city?.name ? `, ${society.city.name}` : ""}. View average price per sq.ft, Jantri rates, amenities and active listings.`
            : "Explore verified residential societies and listings on Square29."
        }
        pageName={`/societies/${slug || ""}`}
        canonicalUrl={slug ? `${process.env.NEXT_PUBLIC_WEB_URL || ""}/societies/${slug}/` : null}
        language={currentLang}
      />

      <div className="bg-gray-50/60 min-h-screen py-8">
        <div className="container px-4 md:px-6">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-6 flex-wrap">
            <Link href={`/?lang=${currentLang}`} className="hover:text-emerald-600">Home</Link>
            <BiChevronRight className="w-3.5 h-3.5" />
            <span>{society.city?.name || "Gujarat"}</span>
            <BiChevronRight className="w-3.5 h-3.5" />
            <Link href={`/properties?locality=${society.locality?.id}&lang=${currentLang}`} className="hover:text-emerald-600">
              {society.locality?.name || "Locality"}
            </Link>
            <BiChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 font-semibold">{society.name}</span>
          </nav>

          {/* Hero Banner Header */}
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    Verified Society Directory
                  </span>
                  {society.state && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      Stamp Duty: {society.state.stamp_duty_pct}%
                    </span>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
                  {society.name}
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-1.5">
                  <IoLocationOutline className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{society.address || `${society.locality?.name}, ${society.city?.name}`}</span>
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <Link
                  href={`/post-property?society=${society.id}&lang=${currentLang}`}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  Sell / Rent in {society.name}
                </Link>
              </div>
            </div>

            {/* Key Statistics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                <div className="text-xs text-emerald-800 font-medium">Avg Resale Price</div>
                <div className="text-lg md:text-xl font-bold text-emerald-950 mt-1">
                  ₹{Number(society.avg_sqft_rate || 4800).toLocaleString()} <span className="text-xs font-normal">/ sq.ft</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100">
                <div className="text-xs text-blue-800 font-medium">Govt Jantri Benchmark</div>
                <div className="text-lg md:text-xl font-bold text-blue-950 mt-1">
                  ₹{Number(society.jantri_rate || 28000).toLocaleString()} <span className="text-xs font-normal">/ sqm</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100">
                <div className="text-xs text-amber-800 font-medium">Society Units</div>
                <div className="text-lg md:text-xl font-bold text-amber-950 mt-1">
                  {society.total_units} <span className="text-xs font-normal">Total Homes</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100">
                <div className="text-xs text-purple-800 font-medium">Active Marketplace</div>
                <div className="text-lg md:text-xl font-bold text-purple-950 mt-1">
                  {society.stats?.total_active_listings || 0} <span className="text-xs font-normal">Listings</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Overview, Amenities & Active Listings */}
            <div className="lg:col-span-2 space-y-8">
              {/* Overview */}
              {society.overview && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">About {society.name}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{society.overview}</p>
                </div>
              )}

              {/* Amenities */}
              {society.amenities?.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Society Amenities & Infrastructure</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {society.amenities.map((amenity, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs font-medium text-gray-700 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                        <IoCheckmarkCircleOutline className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Listings in Society */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    Properties for Sale & Rent in {society.name}
                  </h3>
                  <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setActiveTab("all")}
                      className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === "all" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500"}`}
                    >
                      All ({activeListings.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("sale")}
                      className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === "sale" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500"}`}
                    >
                      Resale ({society.stats?.resale_listings_count || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("rent")}
                      className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === "rent" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500"}`}
                    >
                      Rent ({society.stats?.rental_listings_count || 0})
                    </button>
                  </div>
                </div>

                {filteredListings.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <BiBuildingHouse className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No active listings matching current filter.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredListings.map((item) => (
                      <Link
                        key={item.id}
                        href={`/properties-details/${item.slug_id}?lang=${currentLang}`}
                        className="p-3.5 rounded-2xl border border-gray-100 hover:border-emerald-300 hover:shadow-md transition-all flex gap-3.5 group bg-white"
                      >
                        <div className="w-24 h-24 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                          {item.title_image ? (
                            <Image src={item.title_image} alt={item.title || "Property"} width={96} height={96} unoptimized className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <BiBuilding className="w-6 h-6" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">
                            {item.propery_type}
                          </span>
                          <h4 className="text-xs font-semibold text-gray-900 truncate mt-1 group-hover:text-emerald-700">
                            {item.title}
                          </h4>
                          <div className="text-sm font-bold text-gray-900 mt-2">
                            ₹{Number(item.price).toLocaleString()}
                          </div>
                          {item.category && (
                            <div className="text-[11px] text-gray-500 mt-0.5">{item.category}</div>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Locality Intelligence & Nearby Landmarks */}
            <div className="space-y-6">
              {/* Parent Locality Card */}
              {society.locality && (
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                  <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <BiNavigation className="w-4 h-4 text-emerald-600" />
                    Locality Profile: {society.locality.name}
                  </h4>
                  <p className="text-xs text-gray-500 mb-4">
                    {society.name} is nestled in {society.locality.name}, one of the premier micro-markets in {society.city?.name}.
                  </p>
                  {society.locality.landmarks?.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-gray-700 mb-2">Nearby Landmarks:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {society.locality.landmarks.map((lm, i) => (
                          <span key={i} className="text-[11px] bg-gray-50 text-gray-600 px-2 py-1 rounded-lg border border-gray-100">
                            📍 {lm}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* RERA & Legal Safety Note */}
              <div className="bg-emerald-50/50 rounded-3xl p-6 border border-emerald-100">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm mb-2">
                  <BiShieldQuarter className="w-5 h-5 text-emerald-600" />
                  RERA & Title Clear Guarantee
                </div>
                <p className="text-xs text-emerald-800/80 leading-relaxed">
                  All listings published within registered societies require verification of TP Scheme, Final Plot (FP) numbers, and NA Title clearances.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
