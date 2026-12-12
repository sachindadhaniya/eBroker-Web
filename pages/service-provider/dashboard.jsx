import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import MetaData from "@/components/meta/MetaData";
import ServiceProviderPortalLayout from "@/components/service-provider/ServiceProviderPortalLayout";
import { useTranslation } from "@/components/context/TranslationContext";
import { getProviderDashboardApi } from "@/api/apiRoutes";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  RefreshCw,
} from "lucide-react";

export default function ServiceProviderDashboardPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);
  const jwtToken = useSelector((state) => state?.User?.jwtToken);

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    if (!jwtToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getProviderDashboardApi();
      if (res && !res.error) {
        setDashboard(res);
      } else {
        setError(res?.message || t("Unable to load provider dashboard."));
      }
    } catch (err) {
      setError(err?.message || t("Failed to connect to provider dashboard."));
    } finally {
      setLoading(false);
    }
  }, [jwtToken]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const provider = dashboard?.provider || null;
  const stats = dashboard?.stats || {};
  const recentLeads = Array.isArray(dashboard?.leads)
    ? dashboard.leads.slice(0, 5)
    : [];
  const notifications = Array.isArray(dashboard?.notifications)
    ? dashboard.notifications
    : [];

  return (
    <ServiceProviderPortalLayout
      dashboard={dashboard}
      loading={loading}
      title="Service Provider Portal"
    >
      <MetaData
        title="Service Provider Dashboard | Square29"
        description="View your service provider approval status, lead KPIs, recent inquiries, and notifications."
      />

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={fetchDashboard}
            className="font-semibold underline"
          >
            {t("Retry")}
          </button>
        </div>
      )}

      {/* Approval Status Banner */}
      {provider && (
        <div
          className={`p-4 rounded-2xl border text-xs flex flex-wrap items-center justify-between gap-3 ${
            provider.approval_status === "PENDING"
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : provider.approval_status === "REJECTED"
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {provider.approval_status === "APPROVED" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 shrink-0" />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <strong>
                {provider.approval_status === "PENDING"
                  ? t("Approval Pending")
                  : provider.approval_status === "REJECTED"
                    ? t("Registration Rejected")
                    : t("Approved Provider")}
                :
              </strong>{" "}
              {provider.approval_status === "REJECTED"
                ? provider.rejection_reason || t("Please contact support.")
                : provider.approval_status === "PENDING"
                  ? t("Your profile is under Admin review.")
                  : provider.is_active
                    ? t("Your profile is live and accepting inquiries.")
                    : t("Your profile is currently paused.")}
              {provider.is_featured && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold">
                  ★ {t("Featured")}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            {t("Refresh")}
          </button>
        </div>
      )}

      {/* 6-Metric KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: t("Total Leads"), value: stats.total_leads ?? 0, color: "text-slate-900" },
          { label: t("New Leads"), value: stats.new_leads ?? 0, color: "text-indigo-600" },
          { label: t("Contacted"), value: stats.contacted_leads ?? 0, color: "text-amber-600" },
          { label: t("Quotes Sent"), value: stats.estimate_sent_leads ?? 0, color: "text-purple-600" },
          { label: t("Closed"), value: stats.closed_leads ?? 0, color: "text-emerald-600" },
          { label: t("Conversion Rate"), value: `${stats.conversion_rate ?? 0}%`, color: "text-slate-900" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm"
          >
            <span className="text-[11px] text-slate-500 block">{kpi.label}</span>
            <span className={`text-xl font-black ${kpi.color}`}>{kpi.value}</span>
          </div>
        ))}
      </div>

      {/* Recent Incoming Leads + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Leads */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              {t("Recent Incoming Leads")}
            </h2>
            <Link
              href="/service-provider/leads"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              {t("Manage All")}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="h-36 rounded-xl bg-slate-50 animate-pulse" />
          ) : recentLeads.length === 0 ? (
            <div className="text-center py-8 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-500">
              {t("No incoming leads yet.")}
            </div>
          ) : (
            <div className="space-y-3">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">{lead.customer_name}</div>
                    <div className="text-slate-500">
                      {lead.lead_code} • {[lead.city, lead.property_size].filter(Boolean).join(" • ")}
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {lead.status || "NEW"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Provider Notifications Feed */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Bell className="w-4 h-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              {t("Provider Notifications")}
            </h2>
          </div>

          {loading ? (
            <div className="h-36 rounded-xl bg-slate-50 animate-pulse" />
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-500">
              {t("No notifications yet.")}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {notifications.map((notif, idx) => (
                <div
                  key={notif.id || idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                >
                  <div className="font-bold text-slate-900">{notif.title}</div>
                  {notif.message && <p className="text-slate-600">{notif.message}</p>}
                  {notif.created_at && (
                    <span className="text-[10px] text-slate-400 block">
                      {notif.created_at}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </ServiceProviderPortalLayout>
  );
}
