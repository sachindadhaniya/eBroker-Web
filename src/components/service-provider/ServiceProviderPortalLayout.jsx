import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";
import Layout from "@/components/layout/Layout";
import { useTranslation } from "@/components/context/TranslationContext";
import {
  Briefcase,
  ClipboardList,
  Crown,
  ExternalLink,
  LayoutDashboard,
  LogIn,
  ShieldCheck,
  UserCog,
} from "lucide-react";

export default function ServiceProviderPortalLayout({
  children,
  dashboard = null,
  loading = false,
  title = "Service Provider Portal",
}) {
  const router = useRouter();
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const hasRehydrated = useHasRehydrated();
  const jwtToken = useSelector((state) => state?.User?.jwtToken);
  const currentPath = (router?.pathname || "").split("?")[0];
  const providerStatus = String(
    dashboard?.provider?.status || dashboard?.provider?.verification_status || ""
  )
    .trim()
    .toLowerCase();
  const isProviderBlocked =
    providerStatus === "rejected" || providerStatus === "suspended";

  const navLinks = [
    {
      href: "/service-provider/dashboard",
      label: t("Overview"),
      icon: LayoutDashboard,
    },
    {
      href: "/service-provider/leads",
      label: t("Incoming Leads"),
      icon: ClipboardList,
      badge: Number(dashboard?.stats?.new_leads || 0),
    },
    {
      href: "/service-provider/profile",
      label: t("Profile & Packages"),
      icon: UserCog,
    },
    {
      href: "/service-provider/subscription",
      label: t("Subscription & Featured"),
      icon: Crown,
    },
  ];

  return (
    <Layout>
      <div className="bg-slate-50 min-h-[calc(100vh-140px)] py-6">
        <div className="container mx-auto px-4">
          {/* Top Portal Bar */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 md:p-5 shadow-sm mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-black text-slate-900">
                  {t(title)}
                </h1>
                <p className="text-xs text-slate-500">
                  {dashboard?.provider?.name
                    ? `${dashboard.provider.name} • ${dashboard.provider.city || ""}`
                    : t("Manage leads, quotes, packages & availability")}
                </p>
              </div>
            </div>

            <Link
              href="/home-services"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-colors"
            >
              <span>{t("Customer Marketplace")}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!hasRehydrated ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center shadow-sm max-w-lg mx-auto my-8 text-xs text-slate-500">
              {t("Loading workspace...")}
            </div>
          ) : !jwtToken ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center shadow-sm space-y-4 max-w-lg mx-auto my-8">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 mx-auto">
                <LogIn className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                {t("Sign in to access Service Provider Portal")}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t(
                  "Log in with your account to view incoming service leads, send quotes, and manage your packages."
                )}
              </p>
              <Link
                href="/home-services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
              >
                {t("Go to Home Services Marketplace")}
              </Link>
            </div>
          ) : !loading && dashboard && !dashboard.has_provider_profile ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center shadow-sm space-y-4 max-w-lg mx-auto my-8">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                {t("No Service Provider Profile Linked")}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t(
                  "Register your business in the Home Services Marketplace to unlock your Provider Portal once approved by Admin."
                )}
              </p>
              <Link
                href="/home-services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
              >
                {t("Register as Provider")}
              </Link>
            </div>
          ) : !loading && dashboard && isProviderBlocked ? (
            <div className="rounded-2xl bg-white border border-rose-200 p-10 text-center shadow-sm space-y-4 max-w-lg mx-auto my-8">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                {providerStatus === "suspended"
                  ? t("Provider Account Suspended")
                  : t("Provider Application Rejected")}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {providerStatus === "suspended"
                  ? t(
                      "Your service provider account has been suspended. Please contact support to restore access."
                    )
                  : t(
                      "Your service provider application was rejected. Review your submission or contact support for details."
                    )}
              </p>
              <Link
                href="/home-services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
              >
                {t("Return to Home Services Marketplace")}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Crisp White Sidebar */}
              <aside className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 p-3 shadow-sm space-y-1">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  const active = currentPath === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            active
                              ? "bg-white text-indigo-700"
                              : "bg-rose-600 text-white"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
                <div className="pt-2 mt-2 border-t border-slate-100">
                  <Link
                    href="/home-services"
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{t("Customer Marketplace")}</span>
                  </Link>
                </div>
              </aside>

              {/* Main Content */}
              <main className="lg:col-span-9 space-y-6">{children}</main>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
