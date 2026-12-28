import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
import CustomLink from "../context/CustomLink";
import { featuredIcon, premiumIcon } from "@/assets/svg";

import { useFormatPriceAbbreviated, getDisplayValueForOption, isNonEmptyParameter } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { useListingTypes } from "@/hooks/useListingTypes";
import {
  getListingTypeBadgeStyle,
  isRentProperty,
  resolvePropertyListingType,
} from "@/utils/listingTypes";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";

import { useFavouriteProperty } from "@/hooks/useFavouriteProperty";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import CardSvgIcon from "./CardSvgIcon";

const PropertyVerticalCard = ({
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
  const isRtl = useSSRSafeIsRTL();
  const { isFavourite, isLoading, isUserProperty, handleFavourite, handlePropertyClick, loginModal } =
    useFavouriteProperty(property, handlePropertyLike, removeCard);
  const validParameters = property?.parameters?.filter(isNonEmptyParameter).slice(0, 3);

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="group flex flex-col overflow-hidden w-full md:max-w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 shadow-[0_2px_8px_rgba(4,83,251,0.06)] transition-all duration-300 ease-out hover:cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(4,83,251,0.13)] dark:hover:shadow-black/40 hover:border-brand/30 dark:hover:border-slate-700"
      // FIX: This is now the single source of truth for click events on the card.
    >
      <div className="relative overflow-hidden bg-slate-100 dark:bg-slate-800" onClick={handlePropertyClick}>
        <CustomLink
          href={`${isUserProperty ? `/my-property/${property?.slug_id}` : `/property-details/${property?.slug_id}`}`}
          aria-label={property.title}
          // Make the link non-interactive to keyboard users to avoid confusion, as the parent div handles it.
          onClick={handlePropertyClick}
          tabIndex={-1}
        >
          <ImageWithPlaceholder
            src={property.title_image}
            alt={property.title}
            blurDataURL={property.low_quality_title_image}
            placeholder={property.low_quality_title_image ? "blur" : "empty"}
            width={357}
            height={197}
            className="w-full h-full aspect-[3/2] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/15 opacity-60 transition-opacity duration-300 ease-in-out group-hover:opacity-80"></div>
        </CustomLink>

        <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1.5 items-start">
            {property.promoted && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-brand/90 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-white shadow-sm ring-1 ring-white/15">
                <div className="h-3.5 w-3.5">{featuredIcon()}</div>
                {t("featured")}
              </span>
            )}
            {(property?.is_free_tier == 1 || property?.role_context === "owner") && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600/90 backdrop-blur-md text-white px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 ring-white/15">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse"></span>
                {t("Zero Brokerage")}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-pressed={isFavourite}
            onClick={handleFavourite}
            disabled={isLoading}
            aria-label={isFavourite ? "Remove from favorites" : "Add to favorites"}
            className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-md ring-1 ring-slate-200/60 shadow-sm transition-all duration-200 hover:bg-white ${isLoading ? "cursor-not-allowed opacity-50" : "hover:scale-105"}`}
          >
            {isFavourite ? (
              <FaHeart className="text-sm text-rose-500" />
            ) : (
              <FaRegHeart className="text-sm text-slate-500" />
            )}
          </button>
        </div>

        <span className="absolute bottom-3 flex items-center gap-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10 ltr:left-3 rtl:right-3">
          <CardSvgIcon
            src={property?.category?.image}
            alt={property?.category?.translated_name || property?.category?.name || "category icon"}
            allElements={false}
          />
          <span className="line-clamp-1 text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[110px]">
            {property.category?.translated_name || property.category?.category || "N/A"}
          </span>
        </span>
      </div>

      <div className="flex flex-grow flex-col">
        <div className="flex items-start justify-between gap-2 p-3.5 pb-3">
          <div className="min-w-0 flex-1">
            <h3
              className="mb-1 truncate text-[0.9375rem] font-semibold tracking-tight text-slate-900 dark:text-slate-100"
              title={property?.translated_title || property?.title}
            >
              <CustomLink
                href={`${isUserProperty ? `/my-property/${property?.slug_id}` : `/property-details/${property?.slug_id}`}`}
                className="group-hover:primaryColor transition-colors"
                onClick={handlePropertyClick}
              >
                {/* FIX: Removed the inner onClick handler from the span */}
                <span className="truncate">
                  {property?.translated_title || property?.title}
                </span>
              </CustomLink>
            </h3>
            <p className="truncate text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {[property?.society, property?.area, property?.city, property?.state, property?.country].filter(Boolean).join(", ") || property?.address || ""}
            </p>
          </div>
          {(property.property_type || resolvedListingType) && (
            <span
              style={hasDynamicBadgeColors ? badgeStyle : undefined}
              className={`mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${hasDynamicBadgeColors ? "" : !isRent ? "primarySellBg primarySellText dark:bg-cyan-500/15 dark:text-cyan-300" : "primaryRentBg primaryRentText dark:bg-amber-500/15 dark:text-amber-300"}`}
            >
              {badgeLabel}
            </span>
          )}
        </div>
        {validParameters && validParameters.length > 0 && (
          <dl className="flex w-full flex-wrap gap-y-2 border-y border-slate-100 py-2.5 text-center text-xs dark:border-slate-800/80">
            {validParameters.map((parameter, index) => (
              <div key={parameter.id || index} className="min-w-0 flex-[1_1_6rem] px-2 [overflow-wrap:anywhere]">
                <dt className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400">
                  <span aria-hidden="true" className="shrink-0">
                    <CardSvgIcon src={parameter.image} alt="" />
                  </span>
                  <span className="min-w-0">{parameter.translated_name || parameter.name}</span>
                </dt>
                <dd className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                  {getDisplayValueForOption(parameter) ?? '—'}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div
          className={`mt-auto min-h-[56px] flex items-center justify-between px-3.5 py-2.5 ${!validParameters?.length ? "border-t border-slate-100 dark:border-slate-800/80" : ""}`}
        >
          <div className="flex flex-wrap items-baseline break-words gap-1">
            <span className="text-lg font-bold tracking-tight text-brand dark:text-blue-400">

              {formatPrice(property.price, getListingCurrencyCode(property), getListingCurrencySymbol(property))}

            </span>
            <span className="text-xs leading-none truncate font-medium text-slate-500 dark:text-slate-400">{isRent && property?.rentduration ? "/ " + t(property?.rentduration?.toLowerCase()) : ""}</span>
          </div>
          {property.is_premium ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-500/30 px-2.5 py-1 text-xs font-medium capitalize">
              {premiumIcon()}
              {t("premium")}
            </span>
          ) : (
            <div className="h-7" />
          )}
        </div>
      </div>
      {loginModal}
    </div>
  );
};

export default PropertyVerticalCard;