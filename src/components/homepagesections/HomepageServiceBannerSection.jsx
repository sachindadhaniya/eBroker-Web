import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, ShieldCheck, Wrench } from "lucide-react";
import { useTranslation } from "@/components/context/TranslationContext";

export default function HomepageServiceBannerSection({
  type,
  title,
  translated_title,
  data,
}) {
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const isHomeServices = type === "home_services_section";
  const displayTitle =
    translated_title ||
    title ||
    data?.translated_title ||
    data?.title ||
    (isHomeServices
      ? t("Home Services Marketplace")
      : t("Society Redevelopment & Land JV Desk"));

  const href = isHomeServices ? "/home-services" : "/redevelopment-jv";

  return (
    <section className="container mx-auto px-4 my-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div
            className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
              isHomeServices
                ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                : "bg-emerald-50 border-emerald-200 text-emerald-700"
            }`}
          >
            {isHomeServices ? (
              <Wrench className="w-3.5 h-3.5" />
            ) : (
              <Building2 className="w-3.5 h-3.5" />
            )}
            <span>
              {isHomeServices
                ? t("Verified Home Services")
                : t("Redevelopment & Joint Ventures")}
            </span>
          </div>

          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900">
            {displayTitle}
          </h2>

          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
            {isHomeServices
              ? t(
                  "Compare verified movers, interior designers, solar installers, legal & vastu specialists and book directly."
                )
              : t(
                  "Post society redevelopment or land joint-venture tenders and receive RERA-verified builder proposals."
                )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            {isHomeServices ? (
              <>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  {Number(data?.active_providers_count || 0)} {t("Verified Providers")}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-semibold">
                  {Number(data?.categories_count || 0)} {t("Service Categories")}
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-semibold">
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                {Number(data?.open_tenders_count || 0)} {t("Open Tenders")}
              </span>
            )}
          </div>
        </div>

        <Link
          href={href}
          className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs md:text-sm font-bold shadow-sm transition-colors"
        >
          <span>
            {isHomeServices
              ? t("Explore Home Services")
              : t("Open Redevelopment Desk")}
          </span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
