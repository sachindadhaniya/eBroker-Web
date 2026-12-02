import { useState, useMemo } from "react";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useFormatPriceAbbreviated, generateBase64FilterUrl, truncate, resolveLocalizedUrl } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useRouter } from "next/router";
import { useTranslation } from "../context/TranslationContext";
import { FaArrowRight } from "react-icons/fa";
import CustomLink from "../context/CustomLink";
import SearchBox from "./SearchBox";
import { ReactSVG } from "react-svg";
import { premiumIcon } from "@/assets/svg";
import { useDispatch, useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { setRole } from "@/redux/slices/authSlice";
import Swal from "sweetalert2";
import Autoplay from "embla-carousel-autoplay";

const MainSwiper = ({ slides, showSwiper = true, showSearchBox = true }) => {
  const router = useRouter();
  const t = useTranslation();
  const formatPriceAbbreviated = useFormatPriceAbbreviated();
  const lang = router?.query?.lang;
  const dispatch = useDispatch()

  const images = slides;
  const hasSlides = Array.isArray(images) && images.length > 0;

  const isRtl = useSSRSafeIsRTL();
  const { formatPrice } = useFormatPrice();

  // SearchBox state management for home page - using flat structure
  const [propertyType, setPropertyType] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [keywords, setKeywords] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [postedSince, setPostedSince] = useState('anytime');
  const [amenities, setAmenities] = useState([]);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const userData = useSelector((state) => state.User?.data);
  const webSettings = useQuery(webSettingsQueryDef()).data;
  const sliderStyle = webSettings?.web_slider_style || "glass_card";
  const sliderHeight = webSettings?.web_slider_height || "medium";
  const sliderAutoplay = webSettings?.web_slider_autoplay !== "0" && webSettings?.web_slider_autoplay !== false;
  const sliderShowArrows = webSettings?.web_slider_show_arrows !== "0" && webSettings?.web_slider_show_arrows !== false;
  const sliderOverlayOpacity = String(webSettings?.web_slider_overlay_opacity ?? "20");

  const heightClass =
    sliderHeight === "compact"
      ? "h-[300px] sm:h-[340px] lg:h-[380px]"
      : sliderHeight === "tall"
      ? "h-[400px] sm:h-[520px] lg:h-[660px]"
      : "h-[340px] sm:h-[440px] lg:h-[520px]";

  const overlayClass =
    sliderOverlayOpacity === "60"
      ? "bg-black/60"
      : sliderOverlayOpacity === "40"
      ? "bg-black/40"
      : sliderOverlayOpacity === "20"
      ? "bg-black/20"
      : "bg-transparent";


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

  const handleImageClick = (image) => {

    if (userData?.id && image?.property?.added_by == userData?.id) {
      // User is viewing their own agent-listed property — prompt to switch role
      showAgentSwitchSwal();
    } else if (image?.property?.id) {
      router.push(resolveLocalizedUrl(`/property-details/${image.property.slug_id}`, router));
    } else if (image?.slider_type === "4") {
      window.open(`${image?.link}`, '_blank');
    } else if (String(image?.type) === "5" || image?.slider_type === "5") {
      const targetUrl = image?.custom_design?.cta_link || image?.link;
      if (targetUrl) {
        if (targetUrl.startsWith("http")) {
          window.open(targetUrl, "_blank");
        } else {
          router?.push(resolveLocalizedUrl(targetUrl, router));
        }
      }
    } else if (image?.slider_type === "2") {
      router?.push(resolveLocalizedUrl(`/properties/category/${image?.category?.slug_id}`, router));
    }
  };

  // SearchBox handlers for home page - using flat structure
  const handlePropertyTypeChange = (value) => {
    setPropertyType(value);
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
  };

  const handleKeywordsChange = (value) => {
    setKeywords(value);
  };

  const handleCityChange = (value) => {
    setCity(value);
  };

  const handleStateChange = (value) => {
    setState(value);
  };

  const handleCountryChange = (value) => {
    setCountry(value);
  };

  const handleMinPriceChange = (value) => {
    setMinPrice(value);
  };

  const handleMaxPriceChange = (value) => {
    setMaxPrice(value);
  };

  const handlePostedSinceChange = (value) => {
    setPostedSince(value);
  };

  const handleAmenitiesChange = (value) => {
    setAmenities(value);
  };

  const handleNearbyPlacesChange = (value) => {
    setNearbyPlaces(value);
  };

  const handleFeaturedChange = (value) => {
    setIsFeatured(value);
  };

  const handlePremiumChange = (value) => {
    setIsPremium(value);
  };

  const handleShowAdvancedFiltersChange = (value) => {
    setShowAdvancedFilters(value);
  };

  const handleApplyFilters = () => {
    // Build filters object in the same format as PropertyList.jsx
    const filters = {
      property_type: propertyType === 'All' ? '' : propertyType,
      category_id: selectedCategory || '',
      keywords: keywords || '',
      city: city || '',
      state: state || '',
      country: country || '',
      min_price: minPrice || '',
      max_price: maxPrice || '',
      posted_since: postedSince === 'anytime' ? '' : postedSince,
      promoted: isFeatured,
      is_premium: isPremium,
      amenities: amenities || [],
      nearbyPlaces: nearbyPlaces || [],
      latitude: undefined,
      longitude: undefined,
      radius: undefined,
    };

    // Use generateBase64FilterUrl from helperFunction.js
    const options = {
      isCityPage: false,
      citySlug: '',
      sortBy: '',
      isCategoryPage: false,
      categorySlug: ''
    };

    const base64Filters = generateBase64FilterUrl(filters, options);

    // Navigate to search page with base64 encoded filters (or clean URL if no filters)
    if (base64Filters) {
      router.push(`/search?filters=${encodeURIComponent(base64Filters)}&lang=${lang}`);
    } else {
      router.push(`/search?lang=${lang}`);
    }
    setShowAdvancedFilters(false);
  };

  const handleClearFilters = () => {
    setPropertyType('All');
    setSelectedCategory('');
    setKeywords('');
    setCity('');
    setState('');
    setCountry('');
    setMinPrice('');
    setMaxPrice('');
    setPostedSince('anytime');
    setAmenities([]);
    setNearbyPlaces([]);
    setIsFeatured(false);
    setIsPremium(false);
    setShowAdvancedFilters(false);
  };

  const autoplayPlugin = useMemo(
    () => Autoplay({ delay: 3000, stopOnInteraction: false, stopOnMouseEnter: false }),
    []
  );

  if ((!showSwiper && !showSearchBox) || (!hasSlides && !showSearchBox)) {
    return null;
  }


  // SearchBox renders once below, as a sibling of the carousel, not nested inside the showSwiper/hasSlides branch — hasSlides can flip after mount (otherSectionsQuery refetching once auth state rehydrates), and two separate <SearchBox> instances in mutually-exclusive branches made React unmount/remount it on every flip, resetting its fetch guard and causing a visible layout flicker.
  // Use a subtle negative top margin (-mt-8 md:-mt-12) instead of absolute positioning so SearchBox never covers or hides the slider image/cards on any viewport.
  const searchBoxWrapperClassName = showSwiper && hasSlides
    ? "relative -mt-8 md:-mt-12 z-20 px-4 pb-4"
    : "px-4";

  return (
    <div className={showSwiper && showSearchBox ? "relative w-full h-full" : showSearchBox ? "relative w-full pt-4" : "w-full h-full"}>
      {showSwiper && hasSlides && (
        <div className={sliderStyle === "compact_banner" ? "container mx-auto px-3 pt-3" : "w-full"}>
        <Carousel
          plugins={sliderAutoplay && images.length > 1 ? [autoplayPlugin] : []}
          opts={{
            loop: images.length > 1,
            direction: isRtl ? "rtl" : "ltr",
          }}
          onMouseEnter={sliderAutoplay && images.length > 1 ? autoplayPlugin.stop : undefined}
          onMouseLeave={sliderAutoplay && images.length > 1 ? autoplayPlugin.play : undefined}
          onTouchStart={sliderAutoplay && images.length > 1 ? autoplayPlugin.stop : undefined}
          onTouchEnd={sliderAutoplay && images.length > 1 ? () => setTimeout(() => autoplayPlugin.play, 3000) : undefined}
          className={`w-full h-full relative [&>div]:!py-0 ${sliderStyle === "compact_banner" ? "rounded-3xl overflow-hidden shadow-xl" : ""}`}
        >
          <CarouselContent>
            {images.map((image, index) => (
              <CarouselItem key={index} className="xl:pl-2">
                <div className={`relative w-full ${heightClass} ${image?.slider_type === "4" || image?.slider_type === "2" ? "cursor-pointer" : ""}`} onClick={() => handleImageClick(image)} >
                  <ImageWithPlaceholder
                    width={1920}
                    height={700}
                    src={image?.web_image}
                    alt={`Property ${index + 1}`}
                    className="w-full h-full object-cover"
                    priority={true}
                  />
                  {sliderOverlayOpacity !== "0" && (
                    <div className={`absolute inset-0 pointer-events-none ${overlayClass}`} />
                  )}
                  {(String(image?.type) === "5" || image?.slider_type === "5") && image?.custom_design && (() => {
                    const cd = image.custom_design;
                    const posClass = cd.position === "center"
                      ? "left-1/2 -translate-x-1/2 text-center items-center"
                      : cd.position === "right"
                      ? "right-4 md:right-8 text-left items-start"
                      : "left-4 md:left-8 text-left items-start";
                    const cardTheme = cd.card_style === "dark"
                      ? "bg-slate-950/85 text-white border border-white/15 backdrop-blur-xl rounded-2xl shadow-2xl"
                      : cd.card_style === "solid"
                      ? "bg-white text-slate-900 rounded-2xl shadow-2xl"
                      : cd.card_style === "transparent"
                      ? "bg-transparent text-white drop-shadow-lg"
                      : "bg-white/90 text-slate-900 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50";
                    const widthClass = cd.canvas_width === "sm"
                      ? "max-w-md"
                      : cd.canvas_width === "lg"
                      ? "max-w-3xl"
                      : cd.canvas_width === "full"
                      ? "max-w-5xl"
                      : "max-w-xl";
                    const backdropClass = cd.overlay_bg === "dark"
                      ? "bg-black/45"
                      : cd.overlay_bg === "light"
                      ? "bg-white/35"
                      : cd.overlay_bg === "gradient"
                      ? "bg-gradient-to-r from-black/65 via-black/30 to-transparent"
                      : "";
                    const hasBlocks = Array.isArray(cd.blocks) && cd.blocks.length > 0;
                    const isFreeform = cd.canvas_mode === "freeform" && hasBlocks;
                    const renderSlideBlock = (blk, bIdx) => {
                      const alignCls = blk.align === "center" ? "text-center self-center" : blk.align === "right" ? "text-right self-end" : "text-left self-start";
                      if (blk.type === "badge") {
                        return (
                          <span
                            key={blk.id || bIdx}
                            className={`inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${alignCls}`}
                            style={{ backgroundColor: blk.bgColor || cd.accent_color || "#0453fb", color: blk.textColor || "#ffffff" }}
                          >
                            {blk.text || "NEW LAUNCH"}
                          </span>
                        );
                      }
                      if (blk.type === "heading") {
                        const sizeCls = blk.fontSize === "xl" ? "text-2xl sm:text-3xl md:text-4xl" : blk.fontSize === "lg" ? "text-xl sm:text-2xl md:text-3xl" : blk.fontSize === "sm" ? "text-base sm:text-lg" : "text-lg sm:text-xl md:text-2xl";
                        return (
                          <h2 key={blk.id || bIdx} className={`${sizeCls} font-extrabold leading-tight w-full ${alignCls}`} style={{ color: blk.color || undefined }}>
                            {blk.text}
                          </h2>
                        );
                      }
                      if (blk.type === "text") {
                        const textSize = blk.fontSize === "lg" ? "text-sm sm:text-base" : blk.fontSize === "sm" ? "text-xs" : "text-xs sm:text-sm";
                        return (
                          <p key={blk.id || bIdx} className={`${textSize} leading-relaxed w-full ${alignCls} ${!blk.color && (cd.card_style === "dark" || cd.card_style === "transparent") ? "text-slate-200" : "text-slate-600"}`} style={{ color: blk.color || undefined }}>
                            {blk.text}
                          </p>
                        );
                      }
                      if (blk.type === "image" && blk.url) {
                        const radCls = blk.rounded === "full" ? "rounded-full" : blk.rounded === "xl" ? "rounded-2xl" : blk.rounded === "md" ? "rounded-lg" : "rounded-none";
                        return (
                          <img
                            key={blk.id || bIdx}
                            src={blk.url}
                            alt={blk.alt || "Slide graphic"}
                            onClick={(e) => e.stopPropagation()}
                            className={`object-cover ${radCls} ${alignCls}`}
                            style={{ width: blk.width || "100%", maxHeight: blk.height || "160px" }}
                          />
                        );
                      }
                      if (blk.type === "button") {
                        const btnShape = blk.style === "pill" ? "rounded-full" : "rounded-xl";
                        const isOutline = blk.style === "outline";
                        return (
                          <button
                            key={blk.id || bIdx}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const target = blk.link || cd.cta_link || "/properties";
                              if (target.startsWith("http")) window.open(target, "_blank", "noopener,noreferrer");
                              else router.push(resolveLocalizedUrl(target, router));
                            }}
                            className={`mt-1 inline-flex items-center gap-2 px-5 py-2.5 ${btnShape} text-xs font-bold shadow-md transition hover:opacity-90 ${alignCls}`}
                            style={isOutline ? { border: `2px solid ${blk.bgColor || cd.accent_color || "#0453fb"}`, color: blk.bgColor || cd.accent_color || "#0453fb", backgroundColor: "transparent" } : { backgroundColor: blk.bgColor || cd.accent_color || "#0453fb", color: blk.textColor || "#ffffff" }}
                          >
                            <span>{blk.text || "Explore Now"}</span>
                            <FaArrowRight size={12} />
                          </button>
                        );
                      }
                      if (blk.type === "stats") {
                        const items = String(blk.items || "").split("|").map((s) => s.trim()).filter(Boolean);
                        return (
                          <div key={blk.id || bIdx} className="flex flex-wrap gap-2 w-full pt-1">
                            {items.map((stat, sIdx) => (
                              <span key={sIdx} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${cd.card_style === "dark" || cd.card_style === "transparent" ? "bg-white/15 text-white" : "bg-slate-100 text-slate-800"}`}>
                                {stat}
                              </span>
                            ))}
                          </div>
                        );
                      }
                      if (blk.type === "spacer") {
                        return <div key={blk.id || bIdx} style={{ height: blk.height || "16px" }} />;
                      }
                      if (blk.type === "divider") {
                        return <hr key={blk.id || bIdx} className="w-full my-1 opacity-30" style={{ borderColor: blk.color || "currentColor" }} />;
                      }
                      return null;
                    };

                    return (
                      <div className={`absolute inset-0 pointer-events-none ${backdropClass}`}>
                        <div className="container mx-auto h-full relative">
                          {isFreeform ? (
                            <div className="relative w-full h-full">
                              {cd.blocks.map((blk, bIdx) => (
                                <div
                                  key={blk.id || bIdx}
                                  className="absolute pointer-events-auto"
                                  style={{
                                    left: `${Math.max(0, Math.min(92, Number(blk.x ?? 5)))}%`,
                                    top: `${Math.max(0, Math.min(88, Number(blk.y ?? 15)))}%`,
                                    width: blk.w ? `${Math.max(12, Math.min(96, Number(blk.w)))}%` : "auto",
                                    zIndex: Number(blk.zIndex ?? (10 + bIdx)),
                                    backgroundColor: blk.boxBg && blk.boxBg !== "transparent" ? blk.boxBg : undefined,
                                    padding: blk.boxBg && blk.boxBg !== "transparent" ? "10px 14px" : undefined,
                                    borderRadius: blk.boxBg && blk.boxBg !== "transparent" ? "12px" : undefined,
                                  }}
                                >
                                  {renderSlideBlock(blk, bIdx)}
                                </div>
                              ))}
                            </div>
                          ) : (
                          <div className={`absolute top-1/2 -translate-y-1/2 z-10 w-[92%] ${widthClass} flex flex-col gap-2.5 p-5 md:p-7 pointer-events-auto ${posClass} ${cardTheme}`}>
                            {hasBlocks ? (
                              cd.blocks.map((blk, bIdx) => renderSlideBlock(blk, bIdx))
                            ) : cd.custom_html ? (
                              <div dangerouslySetInnerHTML={{ __html: cd.custom_html }} />
                            ) : (
                              <>
                                {cd.badge && (
                                  <span
                                    className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-white"
                                    style={{ backgroundColor: cd.accent_color || "#0453fb" }}
                                  >
                                    {cd.badge}
                                  </span>
                                )}
                                {cd.title && (
                                  <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold leading-tight">
                                    {cd.title}
                                  </h2>
                                )}
                                {cd.subtitle && (
                                  <p className={`text-xs sm:text-sm ${cd.card_style === "dark" || cd.card_style === "transparent" ? "text-slate-200" : "text-slate-600"}`}>
                                    {cd.subtitle}
                                  </p>
                                )}
                                {cd.cta_text && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleImageClick(image);
                                    }}
                                    className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-md transition hover:opacity-90"
                                    style={{ backgroundColor: cd.accent_color || "#0453fb" }}
                                  >
                                    <span>{cd.cta_text}</span>
                                    <FaArrowRight size={12} />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                  {sliderStyle !== "minimal_clean" && String(image?.type) !== "5" && image?.property && image?.show_property_details && (
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="container mx-auto h-full relative">
                        <div className="absolute top-1/2 left-0 transform -translate-y-1/2 z-10 pl-9 lg:pl-9 xl:pl-0">
                          <div className={`flex flex-col items-start p-2 sm:p-4 md:p-5 w-[214px] md:w-[400px] lg:w-[550px] pointer-events-auto gap-1 md:gap-2 ${
                            sliderStyle === "glass_card"
                              ? "bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50"
                              : "bg-white shadow-lg"
                          }`}>
                            <div className="flex w-full justify-between">
                              <h2 className="text-base line-clamp-2 sm:text-lg md:text-xl lg:text-2xl font-bold text-gray-900 leading-tight">
                                {image.property.translated_title || image.property.title}
                              </h2>
                              <div className="flex items-center gap-1">
                                {image.property.property_type && (
                                  <span
                                    className={`mt-0.5 shrink-0 flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${image.property.property_type === "sell" ? "primarySellBg primarySellText" : "primaryRentBg primaryRentText"}`}
                                  >
                                    {t(image.property.property_type)}
                                  </span>
                                )}
                                {image.property.is_premium == 1 ? (
                                  <span className="flex items-center gap-1 rounded-full bg-[#F9EDD7] py-1 px-2 text-sm font-semibold capitalize">
                                    {premiumIcon()}
                                    <span className="hidden md:block">{t("premium")}</span>
                                  </span>
                                ) : null}
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <ReactSVG
                                src={image?.category?.image}
                                beforeInjection={(svg) => {
                                  svg.setAttribute(
                                    "style",
                                    `height: 100%; width: 100%;`,
                                  );
                                  svg.querySelectorAll("path").forEach((path) => {
                                    path.setAttribute(
                                      "style",
                                      `fill: var(--facilities-icon-color);`,
                                    );
                                  });
                                }}
                                className="w-4 h-4 flex items-center justify-center object-contain shrink-0"
                                alt={image?.category?.translated_name || image?.category?.category || 'parameter icon'}
                              />
                              <span className="text-gray-500">{image?.category?.translated_name || image?.category?.category}</span>
                            </div>
                            <div className="p-1 md:p-2 text-sm text-gray-500 font-medium">
                              {image?.property?.city ? `${image?.property?.city}, ` : ""}{image?.property?.state ? `${image?.property?.state}, ` : ""}{image?.property?.country}
                            </div>

                            {/* Display parameters */}
                            <div className="flex flex-wrap gap-1 md:gap-3 border-y p-1 md:p-2 w-full text-sm text-gray-500 font-medium">
                              {image?.property?.parameters?.slice(0, 4).map((p) => (
                                <div key={p.id} className="flex flex-row items-center justify-center gap-1 border-r last:border-r-0 pr-2 ">
                                  <ReactSVG
                                    src={p.image}
                                    beforeInjection={(svg) => {
                                      svg.setAttribute(
                                        "style",
                                        `height: 100%; width: 100%;`,
                                      );
                                      svg.querySelectorAll("path").forEach((path) => {
                                        path.setAttribute(
                                          "style",
                                          `fill: var(--facilities-icon-color);`,
                                        );
                                      });
                                    }}
                                    className="w-4 h-4 flex items-center justify-center object-contain shrink-0"
                                    alt={p.translated_name || p.name || 'parameter icon'}
                                  />
                                  {`${truncate(p.translated_name || p.name, 6)}: ${truncate(p.value, 6)}`}
                                </div>
                              ))}
                            </div>


                            {/* <hr className="w-full border-t border-gray-200 my-3 sm:my-4 md:my-6" /> */}

                            <div className="flex items-center justify-between w-full">
                              <div className="text-lg md:text-xl font-bold primaryColor">
                                {formatPrice(image.property.price, getListingCurrencyCode(image?.property), getListingCurrencySymbol(image?.property))} <span className="text-sm font-normal">{image?.property?.property_type === "rent" && image?.property?.rentduration ? "/ " + image?.property?.rentduration : ""}</span>
                              </div>
                              <CustomLink
                                // href={`/property-details/${image.property.slug_id}`}
                                onClick={() => handleImageClick(image)}

                                className="bg-gray-900 text-white px-2 py-1 md:px-3 md:py-2 rounded-md text-sm font-normal h-auto pointer-events-auto flex items-center gap-1"
                              >
                                <span className="hidden md:block">{t("viewDetails")}</span>
                                <FaArrowRight size={14} className="flex-shrink-0 rtl:rotate-180" />
                              </CustomLink>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {sliderShowArrows && images && images.length > 1 && (
            <>
              <CarouselPrevious className={"hidden md:absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white hover:bg-gray-100 text-gray-800 border-0 w-8 h-10 md:w-10 md:h-16 rounded-none"} />
              <CarouselNext className="hidden md:absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white hover:bg-gray-100 text-gray-800 border-0 w-8 h-10 md:w-10 md:h-16 rounded-none" />
            </>
          )}
        </Carousel>
        </div>
      )}

      {showSearchBox && (
        <div className={searchBoxWrapperClassName}>
          <div className="container mx-auto shadow-[0px_14px_36px_3px_#ADB3B852] rounded-2xl">
            <SearchBox
              propertyType={propertyType}
              selectedCategory={selectedCategory}
              keywords={keywords}
              city={city}
              state={state}
              country={country}
              minPrice={minPrice}
              maxPrice={maxPrice}
              postedSince={postedSince}
              amenities={amenities}
              nearbyPlaces={nearbyPlaces}
              isFeatured={isFeatured}
              isPremium={isPremium}
              showAdvancedFilters={showAdvancedFilters}
              onPropertyTypeChange={handlePropertyTypeChange}
              onCategoryChange={handleCategoryChange}
              onKeywordsChange={handleKeywordsChange}
              onCityChange={handleCityChange}
              onStateChange={handleStateChange}
              onCountryChange={handleCountryChange}
              onMinPriceChange={handleMinPriceChange}
              onMaxPriceChange={handleMaxPriceChange}
              onPostedSinceChange={handlePostedSinceChange}
              onAmenitiesChange={handleAmenitiesChange}
              onNearbyPlacesChange={handleNearbyPlacesChange}
              onFeaturedChange={handleFeaturedChange}
              onPremiumChange={handlePremiumChange}
              onShowAdvancedFiltersChange={handleShowAdvancedFiltersChange}
              onApplyFilters={handleApplyFilters}
              onClearFilters={handleClearFilters}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MainSwiper;
