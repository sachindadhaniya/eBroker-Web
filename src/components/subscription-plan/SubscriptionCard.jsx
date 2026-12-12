"use client";
import { useState } from "react";
import { BiSolidCheckCircle } from "react-icons/bi";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { useTranslation } from "../context/TranslationContext";
import { FaArrowRight, FaInfoCircle } from "react-icons/fa";
import CustomLink from "../context/CustomLink";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TooltipArrow } from "@radix-ui/react-tooltip";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { uploadBankReceiptFileApi } from "@/api/apiRoutes";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { deduplicateFeatures, findMatchingFeature } from "@/utils/checkPackages/packageTypes";

const FRIENDLY_FEATURE_NAME_MAP = {
  "lead access & contact throttling (monetization engine)": "Buyer contact unlock credits",
  "top search visibility boost": "Top search placement",
  "agency agent team seats": "Team member seats",
  "builder microsite & developer showcase": "Agency or builder microsite",
};

const getDisplayFeatureName = (feature) => {
  const rawName = feature?.translated_name || feature?.name || "";
  if (feature?.translated_name) return rawName;
  const normalized = rawName.trim().toLowerCase().replace(/\s+/g, " ");
  return FRIENDLY_FEATURE_NAME_MAP[normalized] || rawName;
};

const SubscriptionCard = ({ data, allFeatures, subscribePayment, page = "" }) => {
  const t = useTranslation();
  const [isUploading, setIsUploading] = useState(false);
  const [showAllFeatures, setShowAllFeatures] = useState(false);
  const router = useRouter();
  const { lang } = router?.query;
  const isRtl = useSSRSafeIsRTL();
  const initialFeatureCount = 7;
  const assignedCandidates = page === "become-agent" ? data?.package_features : data?.features;
  const featureList = deduplicateFeatures(allFeatures || [], assignedCandidates || []);

  // Prefer the SSR-prefetched react-query cache over Redux (redux-persist'd, populated post-mount only) to avoid a "$" vs real currency_symbol hydration mismatch, same as StoriesRail's webSettings; Redux is the fallback for static-export builds where nothing prefetches the query.
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state?.WebSetting?.data);
  const currencySymbol = (webSettingsQuery.data || webSettingsFromRedux)?.currency_symbol || "$";

  const planName = data?.translated_name || data?.name;
  const isPaidPlan = data?.package_type === "paid";
  const planDurationHours = Number(data?.duration) || 0;
  const isForeverFree = !isPaidPlan && planDurationHours <= 0;
  const isLongTermPlan = isPaidPlan && planDurationHours > 24 * 30;
  const planDurationDays = Math.ceil(planDurationHours / 24);
  const planDurationMonths = Math.max(1, Math.round(planDurationDays / 30));
  const planDurationLabel =
    planDurationDays >= 365 && planDurationDays % 365 === 0
      ? `${planDurationDays / 365} ${planDurationDays / 365 === 1 ? (t("year") || "Year") : (t("years") || "Years")}`
      : `${planDurationDays} ${t("days")}`;

  const findAssignedFeature = (feature) =>
    findMatchingFeature(assignedCandidates, feature, {
      useFeatureId: page === "become-agent",
    });

  const resolvedFeatures = featureList
    .map((feature, index) => ({
      feature,
      assignedFeature: findAssignedFeature(feature),
      index,
    }))
    .sort((a, b) => {
      const aIncluded = Boolean(a.assignedFeature);
      const bIncluded = Boolean(b.assignedFeature);
      if (aIncluded !== bIncluded) {
        return aIncluded ? -1 : 1;
      }
      return a.index - b.index;
    });

  const includedFeatures = resolvedFeatures.filter((item) => Boolean(item.assignedFeature));
  const hasExtraFeatures = includedFeatures.length > initialFeatureCount;
  const visibleFeatures = showAllFeatures
    ? includedFeatures
    : includedFeatures.slice(0, initialFeatureCount);

  const formatPlanPrice = (value) =>
    new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 2,
    }).format(value || 0);

  const handleFileUpload = async (file, transationId) => {
    if (!file) {
      toast.error(t("pleaseSelectFile"));
      return;
    }

    if (!transationId) {
      toast.error(t("transactionInfoMissing"));
      return;
    }

    setIsUploading(true);

    try {
      const response = await uploadBankReceiptFileApi({
        file,
        payment_transaction_id: transationId,
      });

      if (response.error === false) {
        toast.success(t("receiptUploadedSuccessfully"));
        router.push(`/user/transaction-history/?lang=${lang}`);
        return;
      }

      toast.error(response.message || t("receiptUploadFailed"));
    } catch (error) {
      console.error("Error uploading receipt:", error);
      toast.error(error?.message || t("receiptUploadFailed"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleReuploadChange = (event) => {
    handleFileUpload(event.target.files?.[0], data?.payment_transaction_id);
  };

  const renderFooter = () => {
    if (data?.is_active) {
      return (
        <div className={`mt-2 lg:mt-6 rounded-xl border border-white/20 bg-white primaryColor p-2 md:px-4 md:py-3 text-center text-base md:text-lg font-medium shadow-soft-xs`}>
          {t("currentPlan")}
        </div>
      );
    }

    if (data?.package_status === "review") {
      return (
        <div className="mt-6 flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3 md:px-4 md:py-3 text-foreground">
          <div className="flex items-center gap-2">
            <TooltipProvider delayDuration={100}>
              <Tooltip>
                <TooltipTrigger>
                  <FaInfoCircle className="text-muted-foreground" size={16} />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[200px]">
                  {t("verficationPendingTooltip")}
                  <TooltipArrow className="fill-popover" />
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <span className="text-sm font-medium">{t("verificationPending")}</span>
          </div>
          <CustomLink
            href={`/${router?.asPath?.includes("/user/") ? "user/transaction-history" : "agent/transaction-history"}`}
            className="flex items-center gap-2 text-sm font-medium text-foreground hover:primaryColor rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("view")}
            <FaArrowRight className={`${isRtl ? "rotate-180" : ""}`} />
          </CustomLink>
        </div>
      );
    }

    if (data?.package_status === "rejected") {
      return (
        <motion.button
          className="mt-2 lg:mt-6 w-full rounded-xl border border-border bg-background p-2 md:px-4 md:py-3 text-center text-base md:text-lg font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          disabled={isUploading}
        >
          {isUploading ? (
            <span>{t("uploading")}</span>
          ) : (
            <>
              <label htmlFor="reupload-input" className="cursor-pointer">
                {t("reuploadReceipt")}
              </label>
              <input
                id="reupload-input"
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.png"
                className="hidden"
                onChange={handleReuploadChange}
                aria-label={`Reupload document for ${planName} plan`}
              />
            </>
          )}
        </motion.button>
      );
    }

    return (
      <motion.button
        className={`mt-4 w-full rounded-xl p-3 text-center text-sm md:text-base font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          isPaidPlan
            ? "primaryBg text-white shadow-sm hover:opacity-95"
            : "border border-border bg-background text-foreground hover:bg-muted"
        }`}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        aria-label={`Subscribe ${planName} plan`}
        onClick={(event) => subscribePayment(event, data)}
      >
        {t("getStarted")}
      </motion.button>
    );
  };

  return (
    <article
      className={`flex h-full w-full flex-col rounded-2xl border p-5 sm:p-6 transition-shadow hover:shadow-md ${
        data?.is_active
          ? "border-primary primaryBg text-white shadow-card"
          : "border-border bg-card text-foreground shadow-sm"
      }`}
      aria-label={`Subscription plan: ${planName}`}
    >
      <div className="flex flex-1 flex-col gap-4">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`inline-flex w-fit items-center rounded-full px-3.5 py-1.5 text-sm font-bold ${data?.is_active ? "bg-white/20 text-white" : "bg-muted text-foreground"}`}>
              <span className="line-clamp-1">{planName} {!isPaidPlan ? t("plan") : ""}</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {data?.badge_text && (
                <span className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full ${data?.is_active ? "bg-amber-400 text-slate-950" : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"}`}>
                  {data.badge_text}
                </span>
              )}
              {data?.user_type && data?.user_type !== "all" && (
                <span className={`text-[11px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md ${data?.is_active ? "bg-white/20 text-white" : "bg-primary/10 text-primary border border-primary/20"}`}>
                  {t(data.user_type) || data.user_type}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-2 pt-1">
            <span className={`text-2xl md:text-3xl font-extrabold tracking-tight ${data?.is_active ? "text-white" : "text-foreground"}`}>
              {isPaidPlan ? `${currencySymbol}${formatPlanPrice(data?.price)}` : t("free")}
            </span>
            {isPaidPlan && Number(data?.original_price) > Number(data?.price) && (
              <span className={`text-sm font-medium line-through ${data?.is_active ? "text-white/60" : "text-muted-foreground"}`}>
                {currencySymbol}{formatPlanPrice(data.original_price)}
              </span>
            )}
            <span className={`text-sm font-medium ${data?.is_active ? "text-white/85" : "text-muted-foreground"}`}>
              {isForeverFree ? `• ${t("foreverFree")}` : `/ ${planDurationLabel}`}
            </span>
          </div>

          {(Number(data?.response_multiplier) > 1 || Boolean(data?.allows_reusable_slots) || data?.list_duration_type || Number(data?.owner_unlock_quota) > 0) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {Number(data?.response_multiplier) > 1 && (
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${data?.is_active ? "bg-white/20 text-white" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"}`}>
                  {data.response_multiplier}x {t("responses") || "Responses"}
                </span>
              )}
              {Boolean(data?.allows_reusable_slots) && (
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${data?.is_active ? "bg-white/20 text-white" : "bg-blue-500/10 text-blue-700 dark:text-blue-300"}`}>
                  {t("reusableSlots") || "Reusable Slots"}
                </span>
              )}
              {data?.list_duration_type && (
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${data?.is_active ? "bg-white/15 text-white/95" : "bg-muted text-muted-foreground"}`}>
                  {t("listingLiveDuration") || "Listing Live"}:{" "}
                  {data.list_duration_type === "Custom" && data?.custom_duration
                    ? `${data.custom_duration} ${t("days") || "Days"}`
                    : data.list_duration_type}
                </span>
              )}
              {Number(data?.owner_unlock_quota) > 0 && (
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${data?.is_active ? "bg-white/15 text-white/95" : "bg-purple-500/10 text-purple-700 dark:text-purple-300"}`}>
                  {Number(data.owner_unlock_quota) >= 999999
                    ? (t("unlimited") || "Unlimited")
                    : data.owner_unlock_quota}{" "}
                  {t("ownerUnlocks") || "Owner Unlocks"}
                </span>
              )}
            </div>
          )}
        </header>

        <hr className={`border-border ${data?.is_active ? "opacity-25" : ""}`} />

        <section className="flex flex-1 flex-col">
          <div className={`flex flex-col ${showAllFeatures ? "max-h-[300px] overflow-y-auto pr-1" : ""}`}>
            <div className="flex flex-col gap-2.5">
              {visibleFeatures.length === 0 ? (
                <p className={`text-sm ${data?.is_active ? "text-white/80" : "text-muted-foreground"}`}>
                  {t("noFeaturesIncluded") || "Standard plan access"}
                </p>
              ) : (
                visibleFeatures.map(({ feature, assignedFeature }) => {
                  const isDisplayOnly = Boolean(feature?.is_display_only || assignedFeature?.is_display_only);
                  return (
                    <div
                      className={`flex items-center gap-3 text-sm font-medium ${data?.is_active ? "text-white" : "text-muted-foreground"} md:text-base`}
                      key={feature.id}
                    >
                      <span className="mt-0.5 flex-shrink-0 sm:mt-0">
                        <BiSolidCheckCircle size={22} className={`${data?.is_active ? "text-white" : "primaryColor"}`} />
                      </span>
                      <span className="line-clamp-2 break-words flex-1">
                        {getDisplayFeatureName(feature)}
                        {assignedFeature ? (
                          <>
                            {": "}
                            {assignedFeature.limit_type === "limited"
                              ? assignedFeature.limit
                              : t("unlimited")}
                          </>
                        ) : null}
                      </span>
                      {isDisplayOnly ? (
                        <TooltipProvider delayDuration={100}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="shrink-0 cursor-help">
                                <FaInfoCircle
                                  size={14}
                                  className={data?.is_active ? "text-white/75" : "text-amber-500"}
                                  aria-label="Informational feature"
                                />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-[220px] text-xs">
                              {t("displayOnlyFeatureTooltip") || "Included service / informational benefit"}
                              <TooltipArrow className="fill-popover" />
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-2 pt-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {hasExtraFeatures ? (
                <button
                  type="button"
                  className={`inline-flex w-fit text-sm font-semibold rounded-lg px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${data?.is_active ? "text-white" : "primaryColor"}`}
                  onClick={() => setShowAllFeatures((prev) => !prev)}
                  aria-expanded={showAllFeatures}
                >
                  {showAllFeatures ? t("showLess") : t("showMore")}
                </button>
              ) : null}
            </div>

            {page === "become-agent" ? null : renderFooter()}
          </div>
        </section>
      </div>
    </article>
  );
};

export default SubscriptionCard;
