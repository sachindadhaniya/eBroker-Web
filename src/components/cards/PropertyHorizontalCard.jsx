"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useFormatPriceAbbreviated, getDisplayValueForOption, isNonEmptyParameter, handlePackageCheck, truncate, resolveLocalizedUrl } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useFormatPrice } from "@/hooks/useFormatPrice";

import { useTranslation } from "../context/TranslationContext";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import PremiumIcon from "@/assets/premium.svg";
import { addFavouritePropertyApi } from "@/api/apiRoutes";
import React, { useEffect, useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { PackageTypes } from "@/utils/checkPackages/packageTypes";
import { useRouter } from "next/router";
import CardSvgIcon from "./CardSvgIcon";

const PropertyHorizontalCard = ({
  property, handlePropertyLike = (propertyId, isLiked = false) => { },
}) => {
  const t = useTranslation();
  const formatPriceAbbreviated = useFormatPriceAbbreviated();
  const router = useRouter();
  const { lang } = router?.query;
  const userData = useSelector((state) => state.User?.data);
  const { formatPrice } = useFormatPrice();
  const [isFavourite, setIsFavourite] = useState(property?.is_favourite);

  const isUserProperty = property?.added_by == userData?.id;

  const validParameters = property?.parameters
    ?.filter((elem) => isNonEmptyParameter(elem))
    .slice(0, 3);

  const handleFavourite = async () => {
    try {
      const res = await addFavouritePropertyApi({
        property_id: property?.id,
        type: isFavourite ? "0" : "1"
      });
      if (!res?.error) {
        handlePropertyLike(property?.id, isFavourite ? false : true);
        setIsFavourite(!isFavourite);
        toast.success(t(res?.message));
      } else {
        toast.error(res?.message);
      }
    } catch (error) {
      console.error("Error", error);
      toast.error(t(error?.message));
    }
  };

  const handlePropertyClick = (e) => {
    e.preventDefault();
    if (property?.is_premium) {
      handlePackageCheck(e, PackageTypes.PREMIUM_PROPERTIES, router, property?.slug_id, property, isUserProperty, false, t);
    } else if (isUserProperty) {
      router?.push(resolveLocalizedUrl(`/my-property/${property.slug_id}`, router));
    } else {
      router.push(resolveLocalizedUrl(`/property-details/${property.slug_id}`, router));
    }
  };
  return (
    <div
      aria-label={`${property?.translated_title || property?.title} in ${property?.state}`}
      className="group"
    >
      <article
        className="bg-white dark:bg-slate-900/95 lg:h-[250px] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40 hover:border-slate-300/90 dark:hover:border-slate-700 transition-all duration-300 ease-out mx-auto grid grid-cols-1 overflow-hidden rounded-2xl lg:grid-cols-12"
        aria-label={`${property?.translated_title || property?.title} in ${property?.state}`}
      >
        {/* Image Section */}
        <figure className="relative col-span-5 overflow-hidden bg-slate-100 dark:bg-slate-800 group-hover:cursor-pointer">
          <div className="lg:aspect-square h-full w-full" onClick={handlePropertyClick}>
            <ImageWithPlaceholder
              src={property?.title_image}
              alt={property?.translated_title || property?.title || "Property Image"}
              className="h-[240px] lg:h-[250px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              blurDataURL={property?.low_quality_title_image}
              loading="lazy"
            />
          </div>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full absolute top-3 right-3 rtl:right-auto rtl:left-3 bg-slate-900/55 hover:bg-slate-900/80 backdrop-blur-md ring-1 ring-white/20 text-white transition-all duration-200 hover:scale-105"
            aria-label="Add to favourites"
            onClick={handleFavourite}
          >
            {isFavourite ?
              <FaHeart className="text-sm text-rose-500" />
              :
              <FaRegHeart className="text-sm text-white" />
            }
          </button>
          <figcaption className="sr-only">{property?.translated_title || property?.title} {t("in")} {property?.state}</figcaption>
          <div className="absolute left-3 rtl:left-auto rtl:right-3 top-3 flex flex-col gap-1.5 items-start">
            {property?.promoted && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/80 dark:bg-slate-950/85 backdrop-blur-md text-white px-2.5 py-1 text-xs font-semibold ring-1 ring-white/15 shadow-sm">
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
        <div className="md:col-span-7 w-full h-full flex flex-col justify-between bg-white dark:bg-slate-900/95 group-hover:cursor-pointer" onClick={handlePropertyClick}>
          {/* Header Section */}
          <header className="px-4 pt-3.5 pb-2 flex-grow">
            <div className="flex justify-between items-center gap-2">
              <span className="text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg font-semibold text-xs sm:text-sm flex items-center gap-2 text-nowrap max-w-48 overflow-ellipsis">
                <CardSvgIcon
                  src={property?.category?.image}
                  alt={property?.category?.translated_name || property?.category?.name || "category icon"}
                  allElements={false}
                />
                {truncate(property?.category?.translated_name || property?.category?.name, 16)}
              </span>
              <span
                className={`${property?.property_type === "sell" ? "primarySellBg primarySellText dark:bg-cyan-500/15 dark:text-cyan-300" : "primaryRentBg primaryRentText dark:bg-amber-500/15 dark:text-amber-300"} rounded-full px-3 py-1 text-xs font-semibold`}
                itemProp="offeredBy"
              >
                {t(property?.property_type)}
              </span>
            </div>
            <h2 className="mt-2 text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 group-hover:primaryColor transition-colors line-clamp-1">{property?.translated_title || property?.title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5" itemProp="addressLocality">
              {[property?.society, property?.area, property?.city, property?.state, property?.country].filter(Boolean).join(", ") || property?.address || ""}
            </p>
          </header>
          {/* Parameters Section - Always show container for consistent height */}
          <div className="">
            <div className="border-t border-slate-100 dark:border-slate-800/80" />
            <div
              className="flex items-center gap-5 px-4 py-2.5"
              itemProp="additionalProperty"
            >
              {validParameters && validParameters.length > 0 ? (
                validParameters.map((parameter, index) => (
                  <React.Fragment key={index}>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger className="!w-fit">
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
                <div className="h-7 opacity-0">No parameters</div>
              )}
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800/80" />
          </div>
          {/* Footer Section */}
          <footer className="flex items-center justify-between px-4 py-3">
            <span
              className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white"
              itemProp="price"
              content={property?.price}
            >

              {formatPrice(property?.price.toString(), getListingCurrencyCode(property), getListingCurrencySymbol(property))}

            </span>
            {!property?.is_premium && (
              <div className="h-9" />
            )}
            {property?.is_premium && <span
              className="rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30 px-3 py-1 font-semibold text-xs flex items-center gap-1.5"
            >
              <ImageWithPlaceholder src={PremiumIcon} alt={"Premium Icon"} className="w-5 h-5" priority={false} />
              {t("premium")}
            </span>}
          </footer>
        </div>
      </article>
    </div>
  );
};

export default PropertyHorizontalCard;
