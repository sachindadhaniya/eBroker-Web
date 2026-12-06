"use client";
import { useState } from "react";
import { BiSolidCheckCircle, BiSolidXCircle } from "react-icons/bi";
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

const FEATURE_TYPE_ALIASES = {
  property_listing_quota: "property_list",
  property_list: "property_list",
};

const FEATURE_NAME_ALIASES = {
  "property list": "property_list",
  "property listing quota": "property_list",
};

const normalizeFeatureType = (type) => {
  if (!type || typeof type !== "string") return "";
  const normalized = type.trim().toLowerCase();
  return FEATURE_TYPE_ALIASES[normalized] || normalized;
};

const normalizeFeatureName = (name) => {
  if (!name || typeof name !== "string") return "";
  const normalized = name.trim().toLowerCase().replace(/\s+/g, " ");
  return FEATURE_NAME_ALIASES[normalized] || "";
};

const SubscriptionCard = ({ data, allFeatures, subscribePayment, page = "" }) => {
  const t = useTranslation();
  const [isUploading, setIsUploading] = useState(false);
  const [showAllFeatures, setShowAllFeatures] = useState(false);
  const router = useRouter();
  const { lang } = router?.query;
  const isRtl = useSSRSafeIsRTL();
  const initialFeatureCount = 7;
  const featureList = allFeatures || [];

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
  const planDurationLabel = `${planDurationDays} ${t("days")}`;

  const findAssignedFeature = (feature) => {
    const candidates = page === "become-agent" ? data?.package_features : data?.features;
    if (!Array.isArray(candidates) || !feature) return null;

    const idMatch = candidates.find((item) =>
      page === "become-agent"
        ? item?.feature_id === feature.id || item?.feature?.id === feature.id
        : item?.id === feature.id,
    );
    if (idMatch) return idMatch;

    const targetType = normalizeFeatureType(feature?.type);
    if (targetType) {
      const typeMatch = candidates.find(
        (item) => normalizeFeatureType(item?.type ?? item?.feature?.type) === targetType,
      );
      if (typeMatch) return typeMatch;
    }

    const targetNameAlias = normalizeFeatureName(feature?.name);
    if (targetNameAlias) {
      const aliasMatch = candidates.find((item) => {
        const itemType = normalizeFeatureType(item?.type ?? item?.feature?.type);
        const itemNameAlias = normalizeFeatureName(item?.name ?? item?.feature?.name);
        return itemType === targetNameAlias || itemNameAlias === targetNameAlias;
      });
      if (aliasMatch) return aliasMatch;
    }

    return null;
  };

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

  const hasExtraFeatures = resolvedFeatures.length > initialFeatureCount;
  const visibleFeatures = showAllFeatures
    ? resolvedFeatures
    : resolvedFeatures.slice(0, initialFeatureCount);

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
        className="mt-2 lg:mt-6 w-full rounded-xl border border-border bg-background hover:bg-muted p-2 md:px-4 md:py-3 text-center text-base md:text-lg font-medium text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
      className={`flex h-full w-full flex-col rounded-2xl border border-border shadow-card p-5 min-h-[32rem] sm:min-h-[34rem] md:min-h-[36rem] lg:min-h-[38rem] xl:min-h-[40rem] ${data?.is_active ? "primaryBg text-white" : "bg-card text-foreground"} `}
      aria-label={`Subscription plan: ${planName}`}
    >
      <div className="flex flex-1 flex-col gap-2 md:gap-4 lg:gap-6">
        <header className="flex flex-col gap-2 sm:gap-3 md:gap-6 lg:gap-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`inline-flex w-fit items-center gap-2 md:gap-3 rounded-full ${data?.is_active ? "bg-white/[24%]" : "bg-muted"} px-6 py-3 text-base font-bold `}>
              <span className={`line-clamp-1 opacity-100 ${data?.is_active ? "text-white" : "text-foreground"}`}>{planName} {!isPaidPlan ? t("plan") : ""}</span>
            </span>
            {data?.user_type && data?.user_type !== "all" && (
              <span className={`text-xs uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md ${data?.is_active ? "bg-white/20 text-white" : "bg-primary/10 text-primary border border-primary/20"}`}>
                {t(data.user_type) || data.user_type}
              </span>
            )}
          </div>

          <div className="flex flex-col items-start gap-2">
            <h3 className={`break-words text-base md:text-xl lg:text-2xl xl:text-[28px] font-bold ${data?.is_active ? "text-white" : "text-foreground"}`}>
              {planDurationLabel}
            </h3>
          </div>
        </header>

        <hr className={`border-border ${data?.is_active ? "opacity-[24%]" : ""}`} />

        <div className="flex flex-col gap-2">
          <p className={`text-base md:text-xl lg:text-2xl xl:text-[28px] font-bold ${data?.is_active ? "text-white" : "text-foreground"}`}>
            {isPaidPlan
                ? `${currencySymbol}${formatPlanPrice(data?.price)}`
                : t("free")}
          </p>
          <div className={`text-base font-medium ${data?.is_active ? "text-white/80" : "text-muted-foreground"}`}>
            {isForeverFree ? (
              <p>{t("foreverFree")}</p>
            ) : (
              <div className="h-6" aria-hidden="true" />
            )}
          </div>
        </div>

        <hr className={`border-border ${data?.is_active ? "opacity-[24%]" : ""}`} />

        <section className="flex flex-col">
          <div className="flex flex-col overflow-y-auto h-[275px] lg:h-[320px] xl:h-[360px]">
            <div className="flex flex-col gap-2 md:gap-3 lg:gap-5">
              {visibleFeatures.map(({ feature, assignedFeature }) => {

                return (
                  <div
                    className={`flex items-center gap-4 text-sm font-medium ${data?.is_active ? "text-white" : "text-muted-foreground"} md:text-base`}
                    key={feature.id}
                  >
                    <span className="mt-0.5 flex-shrink-0 sm:mt-0">
                      {assignedFeature ? (
                        <BiSolidCheckCircle size={24} className={`${data?.is_active ? "text-white" : "primaryColor"}`} />
                      ) : (
                        <BiSolidXCircle size={24} className="text-destructive" />
                      )}
                    </span>
                    <span className="line-clamp-2 break-words">
                      {feature?.translated_name || feature?.name}
                      {assignedFeature ? (
                        <>
                          {": "}
                          {assignedFeature.limit_type === "limited"
                            ? assignedFeature.limit
                            : t("unlimited")}
                        </>
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-4">
            {hasExtraFeatures ? (
              <button
                type="button"
                className={`inline-flex w-fit self-center text-sm font-semibold rounded-lg px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${data?.is_active ? "text-white" : "primaryColor"}`}
                onClick={() => setShowAllFeatures((prev) => !prev)}
                aria-expanded={showAllFeatures}
              >
                {showAllFeatures ? t("showLess") : t("showMore")}
              </button>
            ) : null}

            {page === "become-agent" ? null : renderFooter()}
          </div>
        </section>
      </div>
    </article>
  );
};

export default SubscriptionCard;
