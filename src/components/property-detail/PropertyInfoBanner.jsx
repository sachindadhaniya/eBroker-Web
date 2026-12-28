import { useTranslation } from "../context/TranslationContext";

import { capitalizeFirstLetter } from "@/utils/helperFunction";
import ListingFacts from "../common/ListingFacts";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";

import { LuMapPin } from "react-icons/lu";
import { IoMdTime } from "react-icons/io";
import CardSvgIcon from "../cards/CardSvgIcon";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { useListingTypes } from "@/hooks/useListingTypes";
import {
  getListingTypeBadgeStyle,
  isRentProperty,
  resolvePropertyListingType,
} from "@/utils/listingTypes";
import PropertyBrochureButton from "../brochure/PropertyBrochureButton";
import ReraVerificationBadge from "../common/ReraVerificationBadge";
import { FaCrown } from "react-icons/fa";

const PropertyInfoBanner = ({ property }) => {
  const t = useTranslation();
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
        : resolvedListingType?.name || t(isRent ? "rent" : "sell");

  return (
    <div className="mb-4">
      <div className="flex flex-col md:flex-row items-center justify-between gap-2 md:gap-6">
        {/* Left side - Title and Location */}
        <div className="flex min-w-0 flex-col gap-1 w-full">
          <span className="leadColor text-xs font-medium">{t("propertyId")} : {property?.id}</span>
          <div className="mb-2 flex items-center gap-2 md:gap-4">
            <div className="primaryBackgroundBg border border-border/60 flex items-center justify-center rounded-xl px-3.5 py-2">
              <CardSvgIcon src={property?.category?.image} className="brandColor h-5 w-5 rounded-full object-cover flex items-center justify-center shrink-0" alt={property?.category?.translated_name || property?.category?.name || 'category icon'} />
              {property?.category?.category && (
                <span className="leadColor ml-2 text-sm font-semibold">
                  {property?.category?.translated_name || property?.category?.category}
                </span>
              )}
            </div>
            {property?.post_created && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground md:text-sm">
                <IoMdTime className="h-4 w-4 md:h-6 md:w-6" />
                <span>{property?.post_created}</span>
              </div>
            )}
          </div>
          {(Boolean(property?.is_prime_exclusive) || property?.rera_number || (property?.verification_tier && property?.verification_tier !== "NONE")) && (
            <div className="flex flex-wrap items-center gap-2">
              {Boolean(property?.is_prime_exclusive) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  <FaCrown className="h-3.5 w-3.5" />
                  {t("primeExclusive") || "Prime Exclusive"}
                </span>
              )}
              {(property?.rera_number || (property?.verification_tier && property?.verification_tier !== "NONE")) && (
                <ReraVerificationBadge
                  reraNumber={property?.rera_number || ""}
                  verificationTier={property?.verification_tier || ""}
                  size="sm"
                />
              )}
            </div>
          )}
          <h1 className="order-first text-foreground text-2xl font-bold tracking-tight lg:text-3xl">
            {capitalizeFirstLetter(property?.translated_title || property?.title)}
          </h1>
        </div>

        {/* Right side - Price and Type */}
        <div className="w-full min-w-0 max-w-full md:w-fit flex flex-col items-end self-start">
          <div className="mb-2 w-full max-w-full md:w-fit flex flex-wrap flex-row-reverse justify-between md:justify-start items-center gap-1 md:gap-3">
            <div className="flex justify-center items-center gap-2">

              <span
                style={hasDynamicBadgeColors ? badgeStyle : undefined}
                className={`status-badge self-end ${hasDynamicBadgeColors ? "" : isRent ? "primaryRentBg primaryRentText" : "primarySellBg primarySellText"} mr-3`}
              >
                {badgeLabel}
              </span>
            </div>
            <span className="min-w-0 [overflow-wrap:anywhere] text-[#064cf4] dark:text-blue-400 text-2xl font-bold lg:text-3xl">

              {formatPrice(property?.price, getListingCurrencyCode(property), getListingCurrencySymbol(property))}

              {isRent &&
                (property?.rentduration || property?.rent_duration) && (
                  <span className="inline-block max-w-full ps-1 text-sm font-normal">
                    /{t((property?.rentduration || property?.rent_duration)?.toLowerCase()) || (property?.rentduration || property?.rent_duration)}
                  </span>
                )}
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs font-semibold sm:justify-between md:text-sm">
        <div className="leadColor flex items-center text-sm">
          <LuMapPin className="mr-1 text-lg shrink-0" />
          <span>
            {[property?.society, property?.area, property?.city, property?.state].filter(Boolean).filter((val, idx, arr) => arr.indexOf(val) === idx).join(", ") || property?.address}
          </span>
        </div>
        <ListingFacts parameters={property?.parameters} />
      </div>
    </div>
  );
};

export default PropertyInfoBanner;
