import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import { useTranslation } from "@/components/context/TranslationContext";
import { getIntelligenceSummaryApi } from "@/api/apiRoutes";
import {
  ArrowRight,
  Building2,
  Calculator,
  FileText,
  Gavel,
  Home,
  Landmark,
  Scale,
  Search,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";

export default function MarketplaceHubPage() {
  const router = useRouter();
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);
  const cityFilter = typeof router.query.city === "string" ? router.query.city.trim() : "";

  const [counts, setCounts] = useState({
    verified_rera_projects: 0,
    active_bank_auctions: 0,
    active_home_service_providers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState("ALL");

  useEffect(() => {
    let active = true;
    getIntelligenceSummaryApi({ city: cityFilter || undefined })
      .then((res) => {
        if (!active) return;
        const dc = res?.data?.diligence_counts;
        if (dc) {
          setCounts({
            verified_rera_projects: Number(dc.verified_rera_projects || 0),
            active_bank_auctions: Number(dc.active_bank_auctions || 0),
            active_home_service_providers: Number(dc.active_home_service_providers || 0),
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [cityFilter]);

  const cityQuery = cityFilter ? `?city=${encodeURIComponent(cityFilter)}` : "";

  const directories = useMemo(
    () => [
      {
        href: `/home-services${cityQuery}`,
        group: "SERVICES",
        title: t("Home Services Marketplace"),
        desc: t(
          "Compare verified movers, interior designers, solar installers, legal & vastu specialists."
        ),
        icon: Wrench,
        badge: loading
          ? "..."
          : `${counts.active_home_service_providers} ${t("Providers")}`,
        accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
      },
      {
        href: "/redevelopment-jv",
        group: "SERVICES",
        title: t("Society Redevelopment & Land JV"),
        desc: t(
          "Post society redevelopment or land joint-venture tenders and receive RERA-verified bids."
        ),
        icon: Building2,
        badge: t("Live Tenders"),
        accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
      },
      {
        href: `/bank-auctions${cityQuery}`,
        group: "MARKETPLACE",
        title: t("SARFAESI Bank Auctions Hub"),
        desc: t(
          "Browse bank-seized properties and distressed assets with transparent reserve prices & EMD deadlines."
        ),
        icon: Gavel,
        badge: loading
          ? "..."
          : `${counts.active_bank_auctions} ${t("Auctions")}`,
        accent: "text-amber-700 bg-amber-50 border-amber-200",
      },
      {
        href: "/rent-agreement",
        group: "DILIGENCE",
        title: t("Digital Rent Agreement"),
        desc: t(
          "Create legally compliant 11-month leave & license or commercial lease agreements online."
        ),
        icon: FileText,
        badge: t("e-Stamp & Formats"),
        accent: "text-sky-700 bg-sky-50 border-sky-200",
      },
      {
        href: "/rera-verify",
        group: "DILIGENCE",
        title: t("Official RERA Verification"),
        desc: t(
          "Verify project RERA registrations and promoter approvals across state authorities."
        ),
        icon: ShieldCheck,
        badge: loading
          ? "..."
          : `${counts.verified_rera_projects} ${t("Verified")}`,
        accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
      },
      {
        href: "/group-buy",
        group: "MARKETPLACE",
        title: t("Group-Buy Property Pools"),
        desc: t(
          "Join collective buyer pools to unlock institutional volume discounts on verified projects."
        ),
        icon: Users,
        badge: t("Collective Pools"),
        accent: "text-purple-700 bg-purple-50 border-purple-200",
      },
      {
        href: "/tax-tds",
        group: "INTELLIGENCE",
        title: t("Section 194-IA TDS & CGDCR FSI"),
        desc: t(
          "Calculate 1% TDS on property transfers, stamp duty, and CGDCR FSI buildable area."
        ),
        icon: Calculator,
        badge: t("Tax & FSI"),
        accent: "text-rose-700 bg-rose-50 border-rose-200",
      },
      {
        href: "/land-legal",
        group: "DILIGENCE",
        title: t("Land & Revenue Legal Diligence"),
        desc: t(
          "Verify 7/12 extracts, title clearance, encumbrance records, and RERA compliance."
        ),
        icon: Scale,
        badge: t("Title & 7/12"),
        accent: "text-cyan-700 bg-cyan-50 border-cyan-200",
      },
      {
        href: "/jantri-rates",
        group: "INTELLIGENCE",
        title: t("Jantri & Circle Rate Intelligence"),
        desc: t(
          "Compare government Jantri/ASR rates vs market averages and estimate registration costs."
        ),
        icon: Landmark,
        badge: t("Live Benchmarks"),
        accent: "text-amber-700 bg-amber-50 border-amber-200",
      },
      {
        href: `/property-intelligence${cityQuery}`,
        group: "INTELLIGENCE",
        title: t("Property Intelligence Hub"),
        desc: t(
          "Explore live bank home loan rates, EMI comparison, Jantri benchmarks, and verified locality reviews."
        ),
        icon: Landmark,
        badge: t("Live Analytics"),
        accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
      },
      {
        href: "/my-booked-home",
        group: "MARKETPLACE",
        title: t("My Booked Home & Escrow"),
        desc: t(
          "Track your property bookings, construction-linked payment schedules, and escrow milestones."
        ),
        icon: Home,
        badge: t("Buyer Desk"),
        accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
      },
    ],
    [counts, loading, t, cityQuery]
  );

  const filteredDirectories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return directories.filter((item) => {
      const matchesGroup = activeGroup === "ALL" || item.group === activeGroup;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [directories, activeGroup, searchQuery]);

  return (
    <Layout>
      <MetaData
        title="Marketplace & Diligence Hub | Square29"
        description="Unified directory for Home Services, Society Redevelopment, SARFAESI Bank Auctions, Digital Rent Agreements, RERA Verification, Group-Buy Pools, TDS/FSI, and Land Legal Diligence."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb
          items={[{ label: t("Marketplace & Diligence Hub"), href: "/marketplace" }]}
        />
      </div>

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Crisp White Header + Live KPI Strip */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {t("Unified Real Estate Ecosystem")}
              </span>
              <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">
                {t("Marketplace & Diligence Hub")}
              </h1>
              <p className="text-xs md:text-sm text-slate-600">
                {t(
                  "Access verified real estate services, legal diligence tools, bank auctions, tax calculators, and collective buying pools in one place."
                )}
              </p>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 font-medium block">
                {t("Verified Service Providers")}
              </span>
              <span className="text-2xl font-black text-indigo-600">
                {loading ? "..." : counts.active_home_service_providers}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 font-medium block">
                {t("Active Bank Auctions")}
              </span>
              <span className="text-2xl font-black text-amber-600">
                {loading ? "..." : counts.active_bank_auctions}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 font-medium block">
                {t("Verified RERA Projects")}
              </span>
              <span className="text-2xl font-black text-emerald-600">
                {loading ? "..." : counts.verified_rera_projects}
              </span>
            </div>
          </div>

          {/* Search & Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap gap-2">
              {[
                { key: "ALL", label: t("All Modules") },
                { key: "SERVICES", label: t("Services & JV") },
                { key: "DILIGENCE", label: t("Legal & RERA") },
                { key: "INTELLIGENCE", label: t("Tax & Jantri") },
                { key: "MARKETPLACE", label: t("Auctions & Pools") },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveGroup(tab.key)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    activeGroup === tab.key
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("Search tools & services...")}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDirectories.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {item.badge}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span>{t("Open Module")}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
