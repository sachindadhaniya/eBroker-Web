"use client";

import React from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useFormatPriceAbbreviated, getDisplayValueForOption, isNonEmptyParameter, truncate } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { useListingTypes } from "@/hooks/useListingTypes";
import {
  getListingTypeBadgeStyle,
  isRentProperty,
  resolvePropertyListingType,
} from "@/utils/listingTypes";

import { useTranslation } from "../context/TranslationContext";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import PremiumIcon from "@/assets/premium.svg";
import { useFavouriteProperty } from "@/hooks/useFavouriteProperty";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import CardSvgIcon from "./CardSvgIcon";

const PropertyHorizontalCard = ({
  property,
  removeCard,
  handlePropertyLike = (propertyId, isLiked = false) => { },
}) => {
  const t = useTranslation();
  const formatPriceAbbreviated = useFormatPriceAbbreviated();
  const { formatPrice } = useFormatPrice();
  const { listingTypes } = useListingTypes();
  const resolvedListingType = resolvePropertyListingType(property, listingTypes);
  const isRent = isRentProperty(property, resolvedListingType);
  const badgeStyle = getListingTypeBadgeStyle(resolvedListingType);
  const hasDynamicBadgeColors = Boolean(badgeStyle.color || badgeStyle.backgroundColor);
  const resolvedSlug = String(resolvedListingType?.slug || "").toLowerCase();
  const badgeLabel =
    resolvedSlug === "rent"
      ? t("rent")
      : resolvedSlug === "sell"
        ? t("sell")
        : resolvedListingType?.name || t(property?.property_type || (isRent ? "rent" : "sell"));
  const { isFavourite, isLoading, handleFavourite, handlePropertyClick, loginModal } =
    useFavouriteProperty(property, handlePropertyLike, removeCard);
  const validParameters = property?.parameters?.filter(isNonEmptyParameter).slice(0, 3);

  return (
    <div
      aria-label={`${property?.translated_title || property?.title} in ${property?.state}`}
      className="group w-full min-w-0"
    >
      <article
        className="bg-white dark:bg-slate-900/95 lg:min-h-[210px] p-2 w-full border border-slate-200 dark:border-slate-800 shadow-[0_2px_8px_rgba(4,83,251,0.06)] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(4,83,251,0.12)] dark:hover:shadow-black/40 hover:border-brand/25 dark:hover:border-slate-700 transition-all duration-300 ease-out mx-auto grid grid-cols-1 overflow-hidden rounded-xl lg:grid-cols-12"
        aria-label={`${property?.translated_title || property?.title} in ${property?.state}`}
      >
        {/* Image Section */}
        <figure className="relative lg:col-span-4 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 group-hover:cursor-pointer">
          <div
            role="link"
            tabIndex={0}
            aria-label={property?.translated_title || property?.title || "View property"}
            className="aspect-[16/9] lg:aspect-auto lg:absolute lg:inset-0 w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
            onClick={handlePropertyClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handlePropertyClick(e);
              }
            }}
          >
            <ImageWithPlaceholder
              src={property?.title_image}
              alt={property?.translated_title || property?.title || "Property Image"}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              blurDataURL={property?.low_quality_title_image}
              loading="lazy"
            />
          </div>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full absolute top-3 right-3 rtl:right-auto rtl:left-3 bg-slate-900/55 hover:bg-slate-900/80 backdrop-blur-md ring-1 ring-white/20 text-white transition-all duration-200 hover:scale-105"
            aria-label={isFavourite ? t('Remove from favourites') : t('Add to favourites')}
            aria-pressed={Boolean(isFavourite)}
            type="button"
            disabled={isLoading}
            onClick={handleFavourite}
          >
            {isFavourite ? (
              <FaHeart className="text-sm text-rose-500" />
            ) : (
              <FaRegHeart className="text-sm text-white" />
            )}
          </button>
          <figcaption className="sr-only">{property?.translated_title || property?.title} {t("in")} {property?.state}</figcaption>
          <div className="absolute left-3 rtl:left-auto rtl:right-3 top-3 flex flex-col gap-1.5 items-start">
            {property?.promoted && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-brand/90 backdrop-blur-md text-white px-2.5 py-1 text-xs font-semibold ring-1 ring-white/15 shadow-sm">
                {t("featured")}
              </span>
            )}
            {(property?.is_free_tier == 1 || property?.role_context === "owner") && (
              <span className="rounded-lg bg-emerald-600/90 dark:bg-emerald-500/90 backdrop-blur-md text-white px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 ring-white/15 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse"></span>
                {t("Zero Brokerage • Owner")}
              </span>
            )}
          </div>
        </figure>

        {/* Content Section */}
        <div
          className="lg:col-span-5 min-w-0 w-full h-full flex flex-col justify-between bg-white dark:bg-slate-900/95"
        >
          {/* Header Section */}
          <header
            role="link"
            tabIndex={0}
            className="px-4 pt-3.5 pb-2 flex-grow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset rounded-t-lg"
            onClick={handlePropertyClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handlePropertyClick(e);
              }
            }}
          >
            <div className="flex justify-between items-center gap-2">
              <span className="text-brand dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1.5 rounded-lg font-semibold text-xs sm:text-sm flex items-center gap-2 text-nowrap max-w-48 overflow-ellipsis">
                <CardSvgIcon
                  src={property?.category?.image}
                  alt={property?.category?.translated_name || property?.category?.name || "category icon"}
                  allElements={false}
                />
                {truncate(property?.category?.translated_name || property?.category?.name, 16)}
              </span>
              <span
                style={hasDynamicBadgeColors ? badgeStyle : undefined}
                className={`${hasDynamicBadgeColors ? "" : !isRent ? "primarySellBg primarySellText dark:bg-cyan-500/15 dark:text-cyan-300" : "primaryRentBg primaryRentText dark:bg-amber-500/15 dark:text-amber-300"} rounded-full px-3 py-1 text-xs font-semibold`}
                itemProp="offeredBy"
              >
                {badgeLabel}
              </span>
            </div>
            <h2 className="mt-2 text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 hover:text-brand transition-colors line-clamp-1">
              {property?.translated_title || property?.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5" itemProp="addressLocality">
              {[property?.society, property?.area, property?.city, property?.state, property?.country].filter(Boolean).join(", ") || property?.address || ""}
            </p>
          </header>
          {/* Parameters Section - Always show container for consistent height */}
          <div className="">
            <div className="border-t border-slate-100 dark:border-slate-800/80" />
            <div
              className="flex flex-wrap items-center gap-2 px-4 py-2.5"
              itemProp="additionalProperty"
            >
              {validParameters && validParameters.length > 0 ? (
                validParameters.map((parameter, index) => (
                  <React.Fragment key={index}>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild className="!w-fit">
                          <div
                            className="flex items-center gap-2 overflow-hidden text-ellipsis"
                            aria-label={parameter?.translated_name || parameter?.name}
                          >
                            <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                              <CardSvgIcon
                                src={parameter?.image}
                                alt={parameter?.translated_name || parameter?.name || "category icon"}
                              />
                            </div>
                            <span
                              className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300"
                              itemProp="numberOfRooms"
                            >
                              {getDisplayValueForOption(parameter) || parameter?.translated_name || parameter?.name}
                            </span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>{parameter?.translated_name || parameter?.name}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    {(index < validParameters.length - 1) && <div className="border-l border-slate-200 dark:border-slate-700 h-5" />}
                  </React.Fragment>
                ))
              ) : (
                // Placeholder divs to maintain layout when no parameters
                <div className="h-7 opacity-0" aria-hidden="true" />
              )}
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800/80" />
          </div>
          </div>
          <footer className="lg:col-span-3 lg:border-s border-slate-200 dark:border-slate-700 flex flex-wrap lg:flex-col items-center justify-center gap-3 px-3 py-3 min-w-0 [overflow-wrap:anywhere]">
            <span
              className="max-w-full text-xl font-extrabold tracking-tight text-brand dark:text-blue-400"
              itemProp="price"
              content={property?.price}
            >
              {formatPrice(String(property?.price ?? ''), getListingCurrencyCode(property), getListingCurrencySymbol(property))}
              {isRent && property?.rentduration && (
                <span className="text-xs font-medium tracking-normal text-slate-500 dark:text-slate-400">
                  {' / '}{t(property.rentduration.toLowerCase())}
                </span>
              )}
            </span>
            <button type="button" onClick={handlePropertyClick} className="w-full rounded-lg bg-brand hover:bg-brand-dark px-3 py-3 text-sm font-semibold text-white focus-visible:ring-2 ring-offset-2 ring-blue-600">
              {t('View details')} <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span>
            </button>
            {property?.is_premium && (
              <span
                className="rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30 px-3 py-1 font-semibold text-xs flex items-center gap-1.5"
              >
                <ImageWithPlaceholder src={PremiumIcon} alt={"Premium Icon"} className="w-5 h-5" priority={false} />
                {t("premium")}
              </span>
            )}
          </footer>
      </article>
      {loginModal}
    </div>
  );
};

export default PropertyHorizontalCard;