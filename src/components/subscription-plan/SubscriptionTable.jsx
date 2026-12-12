import React, { useState } from "react";
import { useTranslation } from "../context/TranslationContext";
import { BiXCircle } from "react-icons/bi";
import { MdCheckCircleOutline } from "react-icons/md";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselDots,
    CarouselPrevious,
    CarouselNext,
} from "@/components/ui/carousel";
import { deduplicateFeatures, findMatchingFeature } from "@/utils/checkPackages/packageTypes";

export const SubscriptionTable = ({ packages = [], features = [], currencySymbol = "" }) => {
    const t = useTranslation();
    const [showAllFeatures, setShowAllFeatures] = useState(false);

    const renderValue = (value) => {
        if (value === true) return <MdCheckCircleOutline className="mx-auto h-6 w-6 primaryColor" />;
        if (value === false) return <BiXCircle className="mx-auto h-6 w-6 text-destructive" />;
        return <span className="break-all text-center text-sm font-medium text-muted-foreground">{value}</span>;
    };

    const getFeatureValue = (pkg, feature) => {
        const matchedFeature = findMatchingFeature(pkg?.package_features, feature, {
            useFeatureId: true,
        });

        if (!matchedFeature) {
            return false;
        }

        if (matchedFeature.limit_type === "unlimited") {
            return t("unlimited");
        }

        return matchedFeature.limit ?? t("limited");
    };

    const renderPrice = (pkg) => {
        if (pkg?.package_type === "free" || pkg?.price === null || pkg?.price === undefined) {
            return t("free");
        }

        return `${currencySymbol || ""}${pkg.price}`;
    };

    const renderDuration = (pkg) => {
        const planDurationHours = Number(pkg?.duration) || 0;
        if (pkg?.package_type === "free" && planDurationHours <= 0) {
            return t("foreverFree");
        }

        const isPaidPlan = pkg?.package_type === "paid";
        const planDurationDays = Math.ceil(planDurationHours / 24);
        if (planDurationDays >= 365 && planDurationDays % 365 === 0) {
            const years = planDurationDays / 365;
            return `${years} ${years === 1 ? (t("year") || "Year") : (t("years") || "Years")}`;
        }
        const isLongTermPlan = isPaidPlan && planDurationHours > 24 * 30;
        const planDurationMonths = Math.max(1, Math.round(planDurationDays / 30));

        return isLongTermPlan
            ? `${planDurationMonths} ${t("months")}`
            : `${planDurationDays} ${t("days")}`;
    };

    const carouselOptions = {
        dragFree: true,
        loop: false,
        slidesToScroll: 1,
    };

    const activePackages = packages.filter(Boolean);
    const activeFeatures = deduplicateFeatures(
        features.filter(Boolean),
        activePackages.flatMap((pkg) => pkg?.package_features || pkg?.features || []),
    );

    if (!activePackages.length || !activeFeatures.length) {
        return null;
    }

    const visibleFeatures =
        showAllFeatures || activeFeatures.length <= 12
            ? activeFeatures
            : activeFeatures.slice(0, 12);

    return (
        <div className="container mx-auto pt-12 pb-20">
            <div className="hidden overflow-x-auto brand-scrollbar rounded-2xl border border-border bg-card shadow-card md:block" role="table" aria-label="Subscription Comparison Table">
                <div className="w-full pb-0">
                    <div className="w-full min-w-max">
                        <div className="flex min-w-full border-b border-border" role="row">
                            <div className="sticky start-0 z-20 w-[200px] md:w-[240px] shrink-0 border-e border-border bg-card p-3 md:p-6" role="columnheader" />
                            {activePackages.map((pkg, idx) => (
                                <div
                                    key={pkg?.id ?? idx}
                                    className={`flex-1 min-w-[150px] shrink-0 border-e border-border p-3 text-center md:p-6 ${idx < activePackages.length - 1 ? "" : "border-e-0"}`}
                                    role="columnheader"
                                >
                                    <div className="mb-2 flex min-h-[36px] flex-col items-center justify-center gap-1 sm:min-h-[40px]">
                                        {pkg?.badge_text && (
                                            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                                                {pkg.badge_text}
                                            </span>
                                        )}
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-foreground sm:text-xs md:text-sm">
                                            {pkg?.name}
                                        </span>
                                    </div>
                                    <div className="mt-1 flex flex-col gap-0.5 text-center sm:gap-1">
                                        <div className="flex items-baseline justify-center gap-1.5">
                                            <span className="text-xl font-bold text-foreground md:text-[28px]">{renderPrice(pkg)}</span>
                                            {pkg?.package_type === "paid" && Number(pkg?.original_price) > Number(pkg?.price) && (
                                                <span className="text-xs text-muted-foreground line-through">
                                                    {currencySymbol}{pkg.original_price}
                                                </span>
                                            )}
                                        </div>
                                        <span className="font-medium text-muted-foreground text-xs md:text-sm">
                                            {t("planValidity") || "Validity"}: {renderDuration(pkg)}
                                        </span>
                                        {pkg?.list_duration_type && (
                                            <span className="text-[11px] text-primary">
                                                {t("listingLiveDuration") || "Listing Live"}:{" "}
                                                {pkg.list_duration_type === "Custom" && pkg?.custom_duration
                                                    ? `${pkg.custom_duration} ${t("days") || "Days"}`
                                                    : pkg.list_duration_type}
                                            </span>
                                        )}
                                        {Number(pkg?.response_multiplier) > 1 && (
                                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                                {pkg.response_multiplier}x {t("responses") || "Responses"}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col" role="rowgroup">
                            {visibleFeatures.map((feature, featureIndex) => (
                                <div
                                    key={feature?.id ?? featureIndex}
                                    className={`group flex min-w-full transition-colors hover:bg-muted/40 ${featureIndex < visibleFeatures.length - 1 ? "border-b border-border" : ""}`}
                                    role="row"
                                >
                                    <div className="sticky start-0 z-10 flex w-[200px] md:w-[240px] shrink-0 items-center border-e border-border bg-card group-hover:bg-muted/40 p-3 text-xs font-bold text-foreground sm:text-sm md:p-6 md:text-base" role="rowheader">
                                        {feature?.translated_name || feature?.name}
                                    </div>
                                    {activePackages.map((pkg, packageIndex) => (
                                        <div
                                            key={`${pkg?.id ?? packageIndex}-${feature?.id ?? featureIndex}`}
                                            className={`flex flex-1 min-w-[150px] shrink-0 items-center justify-center border-e border-border p-3 text-center md:p-6 ${packageIndex < activePackages.length - 1 ? "" : "border-e-0"}`}
                                            role="cell"
                                        >
                                            {renderValue(getFeatureValue(pkg, feature))}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="md:hidden">
                <Carousel opts={carouselOptions} className="relative w-full">
                    <CarouselContent className="">
                        {activePackages.map((pkg, index) => (
                            <CarouselItem key={pkg?.id ?? index} className="basis-[90%] sm:basis-[75%]">
                                <div className="flex h-full min-h-[385px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                                    <div className="border-b border-border px-4 py-6 text-center">
                                        <div className="mb-2 flex min-h-[36px] max-w-full items-center justify-center">
                                            <span className="line-clamp-2 text-[10px] font-bold uppercase tracking-wider text-foreground sm:text-xs">
                                                {pkg?.name}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex flex-col gap-1">
                                            <div className="flex items-baseline justify-center gap-1.5">
                                                <span className="text-2xl font-bold text-foreground">{renderPrice(pkg)}</span>
                                                {pkg?.package_type === "paid" && Number(pkg?.original_price) > Number(pkg?.price) && (
                                                    <span className="text-xs text-muted-foreground line-through">
                                                        {currencySymbol}{pkg.original_price}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-sm font-medium text-muted-foreground">{renderDuration(pkg)}</span>
                                            {pkg?.list_duration_type && (
                                                <span className="text-[11px] text-primary">
                                                    {t("listingLiveDuration") || "Listing Live"}:{" "}
                                                    {pkg.list_duration_type === "Custom" && pkg?.custom_duration
                                                        ? `${pkg.custom_duration} ${t("days") || "Days"}`
                                                        : pkg.list_duration_type}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-1 flex-col divide-y divide-border">
                                        {visibleFeatures.map((feature) => (
                                            <div key={`${pkg?.id}-${feature?.id}`} className="flex min-h-[56px] items-center justify-between gap-4 px-4 py-3">
                                                <span className="truncate text-sm font-semibold text-foreground">
                                                    {feature?.translated_name || feature?.name}
                                                </span>
                                                <span className="shrink-0 text-sm font-medium text-end text-muted-foreground">
                                                    {renderValue(getFeatureValue(pkg, feature))}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <div className="mt-4 flex items-center justify-center gap-3 px-2">
                        <CarouselPrevious className="static h-9 w-9 translate-x-0 translate-y-0 border-border bg-card text-foreground shadow-none flex-shrink-0" />
                        <CarouselDots className="p-3 [&_div]:flex-wrap" />
                        <CarouselNext className="static h-9 w-9 translate-x-0 translate-y-0 border-border bg-card text-foreground shadow-none flex-shrink-0" />
                    </div>
                </Carousel>
            </div>
            {activeFeatures.length > 12 && (
                <div className="mt-4 flex justify-center">
                    <button
                        type="button"
                        onClick={() => setShowAllFeatures((prev) => !prev)}
                        className="rounded-xl border border-border bg-card px-5 py-2 text-xs font-semibold text-primary shadow-sm transition hover:bg-muted"
                    >
                        {showAllFeatures
                            ? (t("showLessFeatures") || "Show Less Features")
                            : `${t("showAllFeatures") || "Show All"} (${activeFeatures.length})`}
                    </button>
                </div>
            )}
        </div>
    );
};
