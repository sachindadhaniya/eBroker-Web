"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/components/context/TranslationContext";
import { FaShieldAlt, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaUsers, FaBuilding } from "react-icons/fa";
import Layout from "@/components/layout/Layout";
import { useSelector } from "react-redux";
import LoginModal from "@/components/modal/LoginModal";
import { resolveMediaUrl } from "@/utils/apiBase";

const AgencyDetailsPage = ({ initialAgency = null }) => {
    const t = useTranslation();
    const router = useRouter();
    const { slug } = router.query;
    const userData = useSelector((state) => state?.User?.data);
    const isLoggedIn = Boolean(userData?.id);
    const [showLoginModal, setShowLoginModal] = useState(false);

    const [agency, setAgency] = useState(initialAgency);
    const [loading, setLoading] = useState(!initialAgency);
    const [activeTab, setActiveTab] = useState("listings"); // 'listings' | 'team' | 'branches'

    useEffect(() => {
        if (!slug || initialAgency) return;

        setLoading(true);
        axios
            .get(`/api/v1/agencies/${slug}`)
            .then((res) => {
                if (res.data?.data) {
                    setAgency(res.data.data);
                }
            })
            .catch((err) => {
                console.error("Error fetching agency details:", err);
            })
            .finally(() => setLoading(false));
    }, [slug, initialAgency]);

    if (loading) {
        return (
            <Layout>
                <div className="min-h-[60vh] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
                </div>
            </Layout>
        );
    }

    if (!agency) {
        return (
            <Layout>
                <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6">
                    <h2 className="text-2xl font-bold text-foreground">Agency Not Found</h2>
                    <p className="text-muted-foreground mt-2">The agency profile you are looking for does not exist or has been deactivated.</p>
                    <Link href="/" className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        Back to Home
                    </Link>
                </div>
            </Layout>
        );
    }

    // JSON-LD Schema.org RealEstateAgent definition
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "RealEstateAgent",
        "name": agency.name,
        "description": agency.about || `${agency.name} - Verified Real Estate Agency`,
        "telephone": agency.phone,
        "email": agency.email,
        "address": agency.address,
        "image": agency.logo,
        "identifier": agency.rera_number,
    };

    return (
        <Layout>
            {/* Inject JSON-LD */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />

            <div className="bg-background min-h-screen pb-16">
                {/* Agency Header Banner */}
                <div className="bg-gradient-to-r from-slate-900 via-primary/90 to-slate-900 text-primary-foreground py-12 px-4 sm:px-6 lg:px-8">
                    <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
                        {/* Logo */}
                        <div className="w-28 h-28 bg-card rounded-2xl shadow-card flex items-center justify-center overflow-hidden flex-shrink-0 p-2 border-2 border-border">
                            {agency.logo ? (
                                <Image src={resolveMediaUrl(agency.logo)} alt={agency.name || "Agency"} width={112} height={112} unoptimized className="w-full h-full object-contain" />
                            ) : (
                                <FaBuilding className="w-12 h-12 text-primary" />
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 text-center md:text-start">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                                <h1 className="text-2xl sm:text-3xl font-extrabold">{agency.name}</h1>
                                {agency.status === "ACTIVE" && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-success/20 text-success-foreground border border-success/30">
                                        <FaShieldAlt className="w-3 h-3 text-success" />
                                        <span>Verified Agency</span>
                                    </span>
                                )}
                                <Link
                                    href="/subscription-plan?tab=agency"
                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-primary-foreground border border-white/20 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span>Enterprise Plans</span>
                                </Link>
                            </div>

                            {agency.rera_number && (
                                <div className="mt-2 text-sm text-primary-foreground/80 flex items-center justify-center md:justify-start gap-1.5 font-mono">
                                    <span className="font-semibold text-primary-foreground">RERA:</span>
                                    <span>{agency.rera_number}</span>
                                </div>
                            )}

                            <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-primary-foreground/85">
                                {isLoggedIn ? (
                                    <>
                                        {agency.phone && (
                                            <a href={`tel:${agency.phone}`} className="flex items-center gap-1.5 hover:text-primary-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
                                                <FaPhoneAlt className="w-3 h-3 text-primary-foreground/80" />
                                                <span>{agency.phone}</span>
                                            </a>
                                        )}
                                        {agency.email && (
                                            <a href={`mailto:${agency.email}`} className="flex items-center gap-1.5 hover:text-primary-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
                                                <FaEnvelope className="w-3 h-3 text-primary-foreground/80" />
                                                <span>{agency.email}</span>
                                            </a>
                                        )}
                                    </>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setShowLoginModal(true)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-primary-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <FaPhoneAlt className="w-3 h-3 text-primary-foreground/80" />
                                        <span>{t("loginToViewContact") || "Login to view contact details"}</span>
                                    </button>
                                )}
                                {agency.address && (
                                    <span className="flex items-center gap-1.5">
                                        <FaMapMarkerAlt className="w-3 h-3 text-primary-foreground/80" />
                                        <span>{agency.address}</span>
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                    {/* Tabs */}
                    <div className="flex border-b border-border bg-card rounded-t-2xl px-6 pt-3 gap-6 text-sm font-medium shadow-card">
                        <button
                            onClick={() => setActiveTab("listings")}
                            className={`pb-3 flex items-center gap-2 border-b-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                activeTab === "listings"
                                    ? "border-primary text-primary font-bold"
                                    : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            <FaBuilding className="w-4 h-4" />
                            <span>Active Properties</span>
                        </button>
                        <button
                            onClick={() => setActiveTab("team")}
                            className={`pb-3 flex items-center gap-2 border-b-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                activeTab === "team"
                                    ? "border-primary text-primary font-bold"
                                    : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            <FaUsers className="w-4 h-4" />
                            <span>Affiliated Brokers</span>
                        </button>
                        <button
                            onClick={() => setActiveTab("branches")}
                            className={`pb-3 flex items-center gap-2 border-b-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                activeTab === "branches"
                                    ? "border-primary text-primary font-bold"
                                    : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            <FaMapMarkerAlt className="w-4 h-4" />
                            <span>Branches</span>
                        </button>
                    </div>

                    {/* Tab Panes */}
                    <div className="bg-card text-card-foreground rounded-b-2xl shadow-card p-6 border-t border-border min-h-[300px]">
                        {activeTab === "listings" && (
                            <div>
                                <h3 className="text-base font-bold text-foreground mb-4">
                                    Properties Listed by {agency.name}
                                </h3>
                                <div className="text-sm text-muted-foreground text-center py-10">
                                    <FaBuilding className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                                    <span>Browse verified properties managed directly by this agency.</span>
                                </div>
                            </div>
                        )}

                        {activeTab === "team" && (
                            <div>
                                <h3 className="text-base font-bold text-foreground mb-4">Certified Agency Agents</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {(agency.agents || []).map((agent) => (
                                        <div key={agent.id} className="p-4 border border-border rounded-xl bg-background flex items-center gap-3 hover:shadow-card transition">
                                            <div className="w-12 h-12 rounded-full bg-muted overflow-hidden flex items-center justify-center font-bold text-muted-foreground">
                                                {agent.name?.charAt(0) || "A"}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-foreground text-sm">{agent.name}</h4>
                                                <span className="text-xs text-primary font-medium">{agent.pivot?.role || "Agent"}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {(!agency.agents || agency.agents.length === 0) && (
                                        <p className="text-sm text-muted-foreground col-span-3 text-center py-8">
                                            No public agents listed currently.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === "branches" && (
                            <div>
                                <h3 className="text-base font-bold text-foreground mb-4">Branch Locations</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(agency.branches || []).map((b) => (
                                        <div key={b.id} className="p-4 border border-border rounded-xl bg-background">
                                            <h4 className="font-bold text-sm text-foreground">{b.name}</h4>
                                            <p className="text-xs text-muted-foreground mt-1">{b.address || "Main City Center"}</p>
                                            {isLoggedIn && b.phone && <p className="text-xs text-primary font-medium mt-2">{b.phone}</p>}
                                        </div>
                                    ))}
                                    {(!agency.branches || agency.branches.length === 0) && (
                                        <p className="text-sm text-muted-foreground col-span-2 text-center py-8">
                                            Main office location at {agency.address || "Corporate Headquarters"}.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {showLoginModal && (
                <LoginModal showLogin={showLoginModal} setShowLogin={setShowLoginModal} />
            )}
        </Layout>
    );
};

export default AgencyDetailsPage;
