"use client";
import React from "react";
import { useTranslation } from "../context/TranslationContext";
import CustomLink from "../context/CustomLink";
import { Users, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const AgentFollowersCard = ({ followersCount = 0, isLoading = false }) => {
    const t = useTranslation();

    if (isLoading) {
        return <Skeleton className="w-full h-full min-h-[130px] rounded-2xl" />;
    }

    const formattedCount = Number(followersCount || 0).toLocaleString();

    return (
        <div className="bg-card rounded-2xl p-5 md:p-6 border border-border shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 h-full min-h-[130px]">
            {/* Left side: Icon + Count + Text */}
            <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 md:w-14 md:h-14 primaryBgLight rounded-xl flex items-center justify-center shrink-0">
                    <Users className="size-6 md:size-7 primaryColor" />
                </div>
                <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl md:text-3xl font-bold text-foreground leading-none">
                            {formattedCount}
                        </span>
                        <span className="text-sm font-semibold text-foreground/80">
                            {followersCount === 1 ? t("follower") : t("followers")}
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-1">
                        {t("followersCtaDesc")}
                    </p>
                </div>
            </div>

            {/* Right side: CTA Button */}
            <CustomLink href="/agent/followers" className="w-full sm:w-auto shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <button
                    type="button"
                    className="w-full sm:w-auto primaryBg text-white font-medium text-sm md:text-base px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <span>{t("viewFollowers")}</span>
                    <ArrowRight className="size-4 rtl:rotate-180" />
                </button>
            </CustomLink>
        </div>
    );
};

export default AgentFollowersCard;
