import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import Layout from "@/components/layout/Layout";
import MetaData from "@/components/meta/MetaData";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import RequestCallbackCard from "@/components/common/RequestCallbackCard";
import { useTranslation } from "@/components/context/TranslationContext";
import { getPackagesApi } from "@/api/apiRoutes";
import { ArrowRight, Briefcase, CheckCircle2, ShieldCheck, Users } from "lucide-react";

export default function BrokerPartnerPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);
  const webSettings = useSelector((state) => state?.WebSetting?.data);
  const currencySymbol = webSettings?.currency_symbol || "₹";

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPackagesApi({ user_type: "agent" })
      .then((res) => {
        if (!active) return;
        setPackages(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setPackages([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <Layout>
      <MetaData
        title={t("brokerPartners") || "Partner With Us — Brokers & Agencies"}
        description={t("brokerPartnersDesc") || "Scale your brokerage with verified owner leads, CRM pipeline tools, and priority listing visibility."}
        pageName="/partners/broker"
      />
      <NewBreadcrumb title={t("brokerPartners") || "Partner With Us — Brokers"} />

      <div className="container mx-auto space-y-10 px-4 py-8 sm:py-12">
        <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card p-6 sm:p-10 shadow-card">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Briefcase className="h-3.5 w-3.5" />
              {t("brokerGrowthSuite") || "Broker & Agency Growth Suite"}
            </span>
            <h1 className="text-2xl font-extrabold text-foreground sm:text-4xl">
              {t("brokerPartnerHeadline") || "Close more deals with verified buyer & owner leads"}
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              {t("brokerPartnerSubheadline") || "Access direct owner inventory, reusable listing slots, WhatsApp buyer blasts, and team CRM workflows."}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/subscription-plan?tab=agent"
                className="primaryBg inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
              >
                {t("exploreBrokerPlans") || "Explore Broker Plans"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/advertise-with-us"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
              >
                {t("advertiseWithUs") || "Advertise With Us"}
              </Link>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { icon: Users, title: "Verified Buyer Unlocks", desc: "Connect with phone-verified buyers & tenants with instant lead dispute protection." },
            { icon: ShieldCheck, title: "Reusable Listing Slots", desc: "Mark deals sold or rented and automatically recycle your active listing slot." },
            { icon: CheckCircle2, title: "1-Click Boost & AI Shorts", desc: "Promote priority listings and generate property reels directly from your broker desk." },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-2">
              <item.icon className="h-6 w-6 text-primary" />
              <h2 className="text-base font-bold text-foreground">{item.title}</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-foreground">
              {t("liveBrokerPlans") || "Live Broker Subscription Plans"}
            </h2>
            <Link href="/subscription-plan?tab=agent" className="text-xs font-semibold text-primary hover:underline">
              {t("viewAllPlans") || "View all plans →"}
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-40 animate-pulse rounded-2xl border border-border bg-muted/40" />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              {t("noBrokerPlansAvailable") || "No broker plans are currently published."}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {packages.slice(0, 6).map((pkg) => (
                <div key={pkg.id} className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3">
                  <div className="space-y-1">
                    {pkg.badge_text && (
                      <span className="inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                        {pkg.badge_text}
                      </span>
                    )}
                    <h3 className="text-base font-bold text-foreground">{pkg.name}</h3>
                    <p className="text-2xl font-extrabold text-primary">
                      {pkg.package_type === "paid" ? `${currencySymbol}${pkg.price}` : (t("free") || "Free")}
                    </p>
                  </div>
                  <Link
                    href="/subscription-plan?tab=agent"
                    className="primaryBg rounded-xl py-2 text-center text-xs font-semibold text-white hover:opacity-90"
                  >
                    {t("getStarted") || "Get Started"}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <RequestCallbackCard
          source="partner_broker"
          title={t("brokerCallbackTitle") || "Want a custom agency or multi-city broker package?"}
          subtitle={t("brokerCallbackSubtitle") || "Our partner onboarding team will call you back with custom seat & lead allocations."}
        />
      </div>
    </Layout>
  );
}
