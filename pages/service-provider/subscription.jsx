import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import MetaData from "@/components/meta/MetaData";
import ServiceProviderPortalLayout from "@/components/service-provider/ServiceProviderPortalLayout";
import CheckoutModal from "@/components/billing/CheckoutModal";
import { useTranslation } from "@/components/context/TranslationContext";
import {
  getProviderDashboardApi,
  getProviderPackagesApi,
  subscribeProviderPackageApi,
} from "@/api/apiRoutes";
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export default function ServiceProviderSubscriptionPage() {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);
  const jwtToken = useSelector((state) => state?.User?.jwtToken);

  const [dashboard, setDashboard] = useState(null);
  const [pkgData, setPkgData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subscribingId, setSubscribingId] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);
  const [checkoutPkg, setCheckoutPkg] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!jwtToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [dashRes, pkgRes] = await Promise.all([
        getProviderDashboardApi().catch(() => null),
        getProviderPackagesApi(),
      ]);
      if (dashRes && !dashRes.error) {
        setDashboard(dashRes);
      }
      if (pkgRes && !pkgRes.error) {
        setPkgData(pkgRes);
      } else {
        setError(pkgRes?.message || t("Unable to load service provider packages."));
      }
    } catch (err) {
      setError(err?.message || t("Failed to connect to packages service."));
    } finally {
      setLoading(false);
    }
  }, [jwtToken]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleSubscribe = async (pkg) => {
    setSubscribingId(pkg.id);
    setActionMessage(null);
    try {
      const res = await subscribeProviderPackageApi(pkg.id);
      if (res && !res.error) {
        if (res.activated) {
          setActionMessage({
            type: "success",
            text: res.message || t("Service provider package activated successfully."),
          });
          fetchAll();
        } else if (res.requires_payment) {
          setCheckoutPkg(pkg);
        } else {
          setActionMessage({
            type: "info",
            text: res.message || t("Subscription request processed."),
          });
        }
      } else {
        setActionMessage({
          type: "error",
          text: res?.message || t("Unable to activate package."),
        });
      }
    } catch (err) {
      setActionMessage({
        type: "error",
        text: err?.message || t("Failed to process subscription."),
      });
    } finally {
      setSubscribingId(null);
    }
  };

  const activePkg = pkgData?.active_package || null;
  const usage = pkgData?.usage || {};
  const packages = Array.isArray(pkgData?.packages) ? pkgData.packages : [];

  const leadsUsed = Number(usage.leads_this_month || 0);
  const leadQuota = usage.monthly_lead_quota ? Number(usage.monthly_lead_quota) : null;
  const quotaPct =
    leadQuota && leadQuota > 0
      ? Math.min(100, Math.round((leadsUsed / leadQuota) * 100))
      : 0;

  return (
    <ServiceProviderPortalLayout
      dashboard={dashboard}
      loading={loading}
      title="Subscription & Featured"
    >
      <MetaData
        title="Subscription & Featured Plans | Service Provider Portal"
        description="Manage your service provider subscription, featured placement, verified badge, and monthly lead quota."
      />

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {actionMessage && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
            actionMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : actionMessage.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-700"
                : "bg-indigo-50 border-indigo-200 text-indigo-700"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Current Active Plan & Quota */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {activePkg ? activePkg.name : t("No Active Provider Plan")}
              </h2>
              <p className="text-xs text-slate-500">
                {activePkg?.package_expires_at
                  ? `${t("Expires")}: ${String(activePkg.package_expires_at).slice(0, 10)}`
                  : t("Upgrade to unlock Featured placement, Verified badge & higher lead quotas.")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-semibold ${
                usage.is_featured
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              ★ {usage.is_featured ? t("Featured") : t("Standard Listing")}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-semibold ${
                usage.is_verified
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {usage.is_verified ? t("Verified") : t("Unverified")}
            </span>
            <button
              type="button"
              onClick={fetchAll}
              disabled={loading}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
              title={t("Refresh")}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Monthly Lead Quota Bar */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700">{t("Monthly Lead Quota")}</span>
            <span className="font-bold text-slate-900">
              {leadQuota ? `${leadsUsed} / ${leadQuota} leads` : `${leadsUsed} leads (${t("Unlimited")})`}
            </span>
          </div>
          {leadQuota && (
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          )}
        </div>
      </section>

      {/* Admin-Configured Service Provider Packages */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">
            {t("Available Provider Plans")}
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-52 rounded-2xl bg-slate-50 border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="text-center py-10 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-500">
            {t("No service provider subscription plans are currently configured in Admin.")}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg) => {
              const isCurrent = activePkg && Number(activePkg.id) === Number(pkg.id);
              const isFree = pkg.package_type === "free" || Number(pkg.price || 0) <= 0;
              return (
                <div
                  key={pkg.id}
                  className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
                    isCurrent
                      ? "border-indigo-500 bg-indigo-50/30"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{pkg.name}</h3>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">
                          {t("Active")}
                        </span>
                      )}
                    </div>

                    <div className="text-2xl font-black text-slate-900">
                      {isFree ? t("Free") : `₹${Number(pkg.price || 0).toLocaleString("en-IN")}`}
                      {pkg.duration_days ? (
                        <span className="text-xs font-normal text-slate-500">
                          {" "}
                          / {pkg.duration_days} {t("days")}
                        </span>
                      ) : null}
                    </div>

                    <ul className="space-y-1.5 text-slate-600">
                      {pkg.provider_featured && (
                        <li className="flex items-center gap-1.5 text-amber-700 font-semibold">
                          ★ {t("Featured Directory Placement")}
                        </li>
                      )}
                      {pkg.provider_verified_badge && (
                        <li className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5" /> {t("Verified Provider Badge")}
                        </li>
                      )}
                      <li>
                        {pkg.provider_monthly_lead_quota
                          ? `${pkg.provider_monthly_lead_quota} ${t("Leads / Month")}`
                          : t("Unlimited Monthly Leads")}
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={subscribingId === pkg.id}
                    onClick={() => handleSubscribe(pkg)}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs transition-colors"
                  >
                    {subscribingId === pkg.id
                      ? t("Processing...")
                      : t("Activate / Subscribe")}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <CheckoutModal
        isOpen={Boolean(checkoutPkg)}
        onClose={() => setCheckoutPkg(null)}
        packageData={checkoutPkg}
        onSuccess={() => {
          setCheckoutPkg(null);
          fetchAll();
        }}
      />
    </ServiceProviderPortalLayout>
  );
}
