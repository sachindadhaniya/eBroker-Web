import { useEffect, useState } from "react";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import CustomLink from "../context/CustomLink";
import { featuredIcon, premiumIcon } from "@/assets/svg";

import { useFormatPriceAbbreviated, getDisplayValueForOption, isNonEmptyParameter, handlePackageCheck, resolveLocalizedUrl } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";

import toast from "react-hot-toast";
import { addFavouritePropertyApi } from "@/api/apiRoutes";
import { FaHeart } from "react-icons/fa";
import { FiHeart } from "react-icons/fi";
import Swal from "sweetalert2";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { useDispatch, useSelector } from "react-redux";
import { PackageTypes } from "@/utils/checkPackages/packageTypes";
import { useRouter } from "next/router";
import CardSvgIcon from "./CardSvgIcon";
import { setRole } from "@/redux/slices/authSlice";
import { trackEvent } from "@/utils/analytics";

const PropertyVerticalCard = ({
  property,
  removeCard,
  handlePropertyLike = (propertyId, isLiked = false) => { },
}) => {
  const t = useTranslation();
  const formatPriceAbbreviated = useFormatPriceAbbreviated();
  const router = useRouter();
  const dispatch = useDispatch()
  const { lang } = router?.query;
  const { formatPrice } = useFormatPrice();
  const isRtl = useSSRSafeIsRTL();

  const isUserLoggedIn = useAuthStatus();
  const userData = useSelector((state) => state.User?.data);
  const isUserProperty = property?.added_by == userData?.id;
  const validParameters = property?.parameters
    ?.filter((elem) => isNonEmptyParameter(elem))
    .slice(0, 3);

  const [isLiked, setIsLiked] = useState(Boolean(property?.is_favourite));
  const [isLoading, setIsLoading] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading) return;

    if (!isUserLoggedIn) {
      Swal.fire({
        title: t("plzLogFirst"),
        icon: "warning",
        allowOutsideClick: true,
        showCancelButton: false,
        customClass: {
          confirmButton: "Swal-confirm-buttons",
          cancelButton: "Swal-cancel-buttons",
        },
        confirmButtonText: t("ok"),
      }).then((result) => {
        if (result.isConfirmed) {
          setShowLoginModal(true);
        }
      });
      return;
    }

    try {
      setIsLoading(true);
      setIsLiked(true);
      setIsDisliked(false);

      const res = await addFavouritePropertyApi({
        property_id: property?.id,
        type: "1",
      });

      if (res.error === false) {
        handlePropertyLike(property?.id, true);
        toast.success(t(res.message));
        trackEvent('add_to_wishlist', {
          item_id: property?.id,
          item_category: 'property',
        });
      } else {
        setIsLiked(false);
        toast.error(t(res.message));
      }
    } catch (error) {
      setIsLiked(false);
      console.error("Error adding to favorites:", error);
      toast.error(t(error?.message) || t("errorAddingToFavorites"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDislike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading) return;

    try {
      setIsLoading(true);
      setIsLiked(false);
      setIsDisliked(true);

      const res = await addFavouritePropertyApi({
        property_id: property?.id,
        type: "0",
      });

      if (res.error === false) {
        handlePropertyLike(property?.id, true);
        toast.success(t(res.message));
        if (removeCard) {
          removeCard(property?.id);
        }
      } else {
        setIsLiked(true);
        setIsDisliked(false);
        toast.error(res.message);
      }
    } catch (error) {
      setIsLiked(true);
      setIsDisliked(false);
      console.error("Error removing from favorites:", error);
      toast.error(t(error?.message) || t("errorRemovingFromFavorites"));
    } finally {
      setIsLoading(false);
    }
  };

  const showAgentSwitchSwal = async () => {
    return Swal.fire({
      title: t("agentSwitchSwalTitle"),
      text: t("agentSwitchSwalText"),
      icon: "warning",
      showCancelButton: true,
      customClass: {
        confirmButton: "Swal-confirm-buttons",
        cancelButton: "Swal-cancel-buttons",
      },
      confirmButtonText: t("yes_switch"),
      cancelButtonText: t("no"),

    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(setRole({ data: "agent" }));
        router?.push(`/agent/properties?lang=${lang}`);
        return true;
      } else {
        return false;
      }
    })
  }

  useEffect(() => {
    setIsLiked(Boolean(property?.is_favourite));
    setIsDisliked(false);
  }, [property?.is_favourite]);

  const handlePropertyClick = async (e) => {
    // FIX: Prevent default link behavior AND stop the event from bubbling further.
    e.preventDefault();
    e.stopPropagation();

    // 1. Owner checks first — before any premium gate
    if (isUserProperty && property?.role_context === "agent") {
      // User is viewing their own agent-listed property — prompt to switch role
      await showAgentSwitchSwal();
    } else if (isUserProperty) {
      // User owns this property (user role) — take them to their listing directly
      router?.push(resolveLocalizedUrl(`/my-property/${property.slug_id}`, router));
    } else if (property?.is_premium) {
      // Non-owner visiting a premium property — run package check
      handlePackageCheck(e, PackageTypes.PREMIUM_PROPERTIES, router, property?.slug_id, property, false, false, t, true);
    } else {
      trackEvent('select_item', {
        item_id: property?.id,
        item_list_name: 'search_results',
      });
      router.push(resolveLocalizedUrl(`/property-details/${property.slug_id}`, router));
    }
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="group flex flex-col overflow-hidden w-full md:max-w-full rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/95 shadow-sm transition-all duration-300 ease-out hover:cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/[0.06] dark:hover:shadow-black/40 hover:border-slate-300/90 dark:hover:border-slate-700"
    // FIX: This is now the single source of truth for click events on the card.
    >
      {/* FIX: Removed onClick from this div to avoid multiple handlers */}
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
            className="w-full h-full aspect-[16/10] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/15 opacity-60 transition-opacity duration-300 ease-in-out group-hover:opacity-80"></div>
        </CustomLink>

        <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1.5 items-start">
            {property.promoted && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/80 dark:bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md ring-1 ring-white/15 shadow-sm">
                <div className="h-3.5 w-3.5">{featuredIcon()}</div>
                {t("featured")}
              </span>
            )}
            {(property?.is_free_tier == 1 || property?.role_context === "owner") && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/90 dark:bg-emerald-500/90 backdrop-blur-md text-white px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 ring-white/15">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse"></span>
                {t("Zero Brokerage")}
              </span>
            )}
          </div>
          {!property.promoted && !(property?.is_free_tier == 1 || property?.role_context === "owner") && <div></div>}

          <button
            onClick={isLiked ? handleDislike : handleLike}
            disabled={isLoading}
            aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
            className={`flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/55 text-white backdrop-blur-md ring-1 ring-white/20 transition-all duration-200 hover:bg-slate-900/80 ${isLoading ? "cursor-not-allowed opacity-50" : "hover:scale-105"}`}
          >
            {isLiked ? (
              <FaHeart className="text-sm text-rose-500" />
            ) : (
              <FiHeart className="text-sm text-white" />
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
              className="mb-1 truncate text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
              title={property?.translated_title || property?.title}
            >
              <CustomLink
                href={`${isUserProperty ? `/my-property/${property?.slug_id}` : `/property-details/${property?.slug_id}`}`}
                className="group-hover:primaryColor transition-colors"
                // Make the link non-interactive to avoid duplicate focus/click targets.
                onClick={handlePropertyClick}
                tabIndex={-1}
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
          {property.property_type && (
            <span
              className={`mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${property.property_type === "sell" ? "primarySellBg primarySellText dark:bg-cyan-500/15 dark:text-cyan-300" : "primaryRentBg primaryRentText dark:bg-amber-500/15 dark:text-amber-300"}`}
            >
              {t(property.property_type)}
            </span>
          )}
        </div>
        {validParameters && validParameters.length > 0 && (
          <TooltipProvider delayDuration={100}>
            <div className="grid w-full grid-cols-3 divide-x rtl:divide-x-reverse divide-slate-100 dark:divide-slate-800/80 border-y border-slate-100 dark:border-slate-800/80 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              {validParameters.map((parameter, index) => (
                <Tooltip key={parameter.id || index}>
                  <TooltipTrigger asChild>
                    <div
                      className="flex cursor-default items-center justify-center gap-1.5 px-2 min-w-0"
                      aria-label={parameter?.translated_name || parameter?.name}
                    >
                      <CardSvgIcon
                        src={parameter.image}
                        alt={parameter.translated_name || parameter.name || "parameter icon"}
                      />
                      <span className="truncate text-slate-600 dark:text-slate-300">
                        {getDisplayValueForOption(parameter) || parameter?.translated_name || parameter?.name}
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    <p>{parameter?.translated_name || parameter?.name}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </TooltipProvider>
        )}

        <div
          className={`mt-auto min-h-[56px] flex items-center justify-between px-3.5 py-2.5 ${!validParameters?.length ? "border-t border-slate-100 dark:border-slate-800/80" : ""}`}
        >
          <div className="flex flex-wrap items-baseline break-words gap-1">
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">

              {formatPrice(property.price, getListingCurrencyCode(property), getListingCurrencySymbol(property))}

            </span>
            <span className="text-xs leading-none truncate font-medium text-slate-500 dark:text-slate-400">{property?.property_type === "rent" && property?.rentduration ? "/ " + t(property?.rentduration?.toLowerCase()) : ""}</span>
          </div>
          {property.is_premium ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30 px-2.5 py-1 text-xs font-semibold capitalize">
              {premiumIcon()}
              {t("premium")}
            </span>
          ) : (
            <div className="h-7" />
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyVerticalCard;
