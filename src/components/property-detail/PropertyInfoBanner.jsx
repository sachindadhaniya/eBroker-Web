import { useTranslation } from "../context/TranslationContext";

import { capitalizeFirstLetter, getDisplayValueForOption } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";

import { LuMapPin } from "react-icons/lu";
import { IoMdTime } from "react-icons/io";
import CardSvgIcon from "../cards/CardSvgIcon";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import PropertyBrochureButton from "../brochure/PropertyBrochureButton";
import ReraVerificationBadge from "../common/ReraVerificationBadge";
import { FaCrown } from "react-icons/fa";

const PropertyInfoBanner = ({ property }) => {
  const t = useTranslation();
  const { formatPrice } = useFormatPrice();

  return (
    <div className="bg-card border border-border rounded-2xl p-4 shadow-card md:p-5 lg:p-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-2 border-b border-border pb-3 md:gap-6">
        {/* Left side - Title and Location */}
        <div className="flex flex-col gap-3 w-full">
          <span className="block md:hidden leadColor text-sm font-medium">{t("propertyId")} : {property?.id}</span>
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
          <h2 className="text-foreground text-xl font-bold tracking-tight sm:text-lg md:text-xl lg:text-2xl">
            {capitalizeFirstLetter(property?.translated_title || property?.title)}
          </h2>
        </div>

        {/* Right side - Price and Type */}
        <div className="w-full md:w-fit flex flex-col items-end self-start">
          <div className="mb-2 w-full md:w-fit flex flex-row-reverse md:flex-col justify-between  md:justify-normal items-center gap-1 md:gap-3">
            <div className="flex justify-center items-center gap-2">
              <span className="hidden md:block text-nowrap leadColor text-sm font-medium">{t("propertyId")} : {property?.id}</span>
              <span
                className={`status-badge self-end ${(property?.property_type === "rent" || property?.property_type === "Rent" || property?.property_type === 1 || property?.property_type === "1" || String(property?.property_type || "").toLowerCase() === "rent") ? "primaryRentBg primaryRentText" : "primarySellBg primarySellText"} mr-3`}
              >
                {t((property?.property_type === "rent" || property?.property_type === "Rent" || property?.property_type === 1 || property?.property_type === "1" || String(property?.property_type || "").toLowerCase() === "rent") ? "rent" : "sell")}
              </span>
            </div>
            <span className="brandColor text-sm font-bold sm:text-base md:text-xl lg:text-2xl">

              {formatPrice(property?.price, getListingCurrencyCode(property), getListingCurrencySymbol(property))}

              {(property?.property_type === "rent" || property?.property_type === "Rent" || property?.property_type === 1 || property?.property_type === "1" || String(property?.property_type || "").toLowerCase() === "rent") &&
                (property?.rentduration || property?.rent_duration) && (
                  <span className="ml-1 text-sm font-normal">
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
            {[property?.society, property?.area, property?.city, property?.state, property?.country, property?.address].filter(Boolean).filter((val, idx, arr) => arr.indexOf(val) === idx).join(", ")}
          </span>
        </div>
        <div className="place-self-center flex flex-wrap justify-center md:justify-normal items-center gap-4 md:gap-4 [&>div:last-child>span]:border-0">
          {property?.parameters?.slice(0, 4)?.map((parameter, idx) => (
            <div
              key={parameter?.id}
              className="flex items-center gap-2 md:gap-3"
            >
              <CardSvgIcon src={parameter?.image} className="leadColor h-4 w-4 object-contain flex items-center justify-center shrink-0" alt={parameter?.translated_name || parameter?.name || 'facilites icon'} />

              <span className="text-sm truncate font-medium">
                {getDisplayValueForOption(parameter)}
              </span>
              <span className="h-4 border-e border-border" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PropertyInfoBanner;
