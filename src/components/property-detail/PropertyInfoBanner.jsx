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

  const formattedPrice = String(
    formatPrice(property?.price, getListingCurrencyCode(property), getListingCurrencySymbol(property)) || ""
  ).replace(/(\d)(Cr|Lac|L|K)\b/i, "$1 $2");

  return (
    <div className="mb-5 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-card">
      {/* Crisp Eyebrow Badge Row — Sell / Rent / PG aligns right above Price */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand/10 px-3 py-1">
            <CardSvgIcon
              src={property?.category?.image}
              className="brandColor h-4 w-4 rounded-full object-cover flex items-center justify-center shrink-0"
              alt={property?.category?.translated_name || property?.category?.name || 'category icon'}
            />
            {property?.category?.category && (
              <span className="text-xs font-semibold text-brand dark:text-blue-300">
                {property?.category?.translated_name || property?.category?.category}
              </span>
            )}
          </div>
          {(property?.rera_number || (property?.verification_tier && property?.verification_tier !== "NONE")) && (
            <ReraVerificationBadge
              reraNumber={property?.rera_number || ""}
              verificationTier={property?.verification_tier || ""}
              size="sm"
            />
          )}
          {Boolean(property?.is_prime_exclusive) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300 border border-amber-500/30">
              <FaCrown className="h-3.5 w-3.5" />
              {t("primeExclusive") || "Prime Exclusive"}
            </span>
          )}
          <span className="rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {t("propertyId")} : {property?.id}
          </span>
          {property?.post_created && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <IoMdTime className="h-3.5 w-3.5" />
              {property?.post_created}
            </span>
          )}
        </div>

        {/* Listing Type Badge (Sell / Rent / PG) — sits directly above Price */}
        <span
          style={hasDynamicBadgeColors ? badgeStyle : undefined}
          className={`status-badge shrink-0 !rounded-full !px-3.5 !py-1 !text-xs !font-bold ${hasDynamicBadgeColors ? "" : isRent ? "primaryRentBg primaryRentText" : "primarySellBg primarySellText"}`}
        >
          {badgeLabel}
        </span>
      </div>

      {/* Editorial Title + High-Contrast Price Block */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-foreground text-2xl font-extrabold tracking-tight lg:text-3xl leading-tight">
            {capitalizeFirstLetter(property?.translated_title || property?.title)}
          </h1>
          <div className="text-muted-foreground flex items-center text-sm font-medium">
            <LuMapPin className="mr-1.5 h-4 w-4 text-brand shrink-0" />
            <span>
              {[property?.society, property?.area, property?.city, property?.state].filter(Boolean).filter((val, idx, arr) => arr.indexOf(val) === idx).join(", ") || property?.address}
            </span>
          </div>
        </div>

        <div className="w-full min-w-0 max-w-full md:w-fit flex flex-col items-start md:items-end shrink-0">
          <span className="min-w-0 whitespace-nowrap text-brand dark:text-blue-400 text-2xl font-extrabold tracking-tight lg:text-3xl leading-tight">
            {formattedPrice}
            {isRent &&
              (property?.rentduration || property?.rent_duration) && (
                <span className="inline-block max-w-full ps-1 text-sm font-normal text-muted-foreground">
                  /{t((property?.rentduration || property?.rent_duration)?.toLowerCase()) || (property?.rentduration || property?.rent_duration)}
                </span>
              )}
          </span>
        </div>
      </div>

      {/* Key Facts Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs font-semibold md:text-sm">
        <ListingFacts parameters={property?.parameters} />
      </div>
    </div>
  );
};

export default PropertyInfoBanner;
