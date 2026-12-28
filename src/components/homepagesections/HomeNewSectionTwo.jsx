import { useRef, useState } from "react";
// Always part of the homepage's initial SSR-rendered content (not optional/heavy like the Leaflet map), so imported statically rather than via next/dynamic() — dynamic import with no loading fallback rendered null instead of the card if the chunk hadn't loaded by hydration, causing a hydration mismatch against the server's HTML (most visible in dev, possible on slow networks in prod).
import PropertyVerticalCard from "@/components/cards/PropertyVerticalCard";
import PropertyCityCard from "../cards/PropertyCityCard";
import ProjectCardWithSwiper from "../cards/ProjectCardWithSwiper";
import CityCard from "../cards/CityCard";

import Autoplay from "embla-carousel-autoplay";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselDots,
} from "@/components/ui/carousel";
import { useTranslation } from "@/components/context/TranslationContext";
import { MdArrowForward } from "react-icons/md";
import { getBgColorConfig, getLocationLatLngFilter, getProjectFilters } from "@/utils/helperFunction";
import { useIsMobile } from "@/hooks/use-mobile";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { setLockedFilter } from "@/redux/slices/propertyListSlice";
import { useSSRSafeLocation } from "@/hooks/useSSRSafeLocation";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";


const HomeNewSectionTwo = ({
  translated_title,
  title,
  data,
  name,
  label,
  type = "",
  with_image = false,
  passLocationFilter = false,
}) => {
  const t = useTranslation();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const isRtl = useSSRSafeIsRTL();
  const autoplayPlugin = useRef(
    Autoplay({
      delay: 3000, // 3 seconds delay between slides
      stopOnInteraction: true, // Stop autoplay when user touches/swipes the carousel
      stopOnMouseEnter: false, // Continue autoplay on mouse enter (mobile doesn't have mouse)
      stopOnFocusIn: false, // Continue autoplay when carousel gains focus
      playOnInit: true, // Start autoplay immediately when carousel initializes
    })
  );
  const [api, setApi] = useState(null);
  const bgColor = getBgColorConfig(type);
  // SSR-safe: {} (no location filter) until mounted, matching what SSR always produces — see useSSRSafeLocation's comment.
  const locationData = useSSRSafeLocation();
  // Not router.query.lang: a bare "/" request has no ?lang=, so every link below rendered as "?lang=undefined" in the SSR HTML. See the hook.
  const activeLocale = useActiveLocale();

  const getLockValue = () => {
    switch (type) {
      case "projects_section":
        return "location";
      case "most_viewed_properties_section":
        return "most_viewed";
      case "most_liked_properties_section":
        return "most_liked";
      default:
        return null;
    }
  };

  const handleLink = () => {
    switch (type) {
      case "nearby_properties_section":
        return `/properties/properties-nearby-city?lang=${activeLocale}`;
      case "properties_by_cities_section":
        return `/properties/properties-nearby-city?lang=${activeLocale}`;
      case "projects_section":
        return `/projects` + (passLocationFilter ? getProjectFilters(activeLocale, {}, locationData) : `?lang=${activeLocale}`);
      case "most_viewed_properties_section":
        return `/properties/most-viewed-properties` + (passLocationFilter ? getLocationLatLngFilter("", "", activeLocale, locationData) : `?lang=${activeLocale}`);
      case "most_liked_properties_section":
        return `/properties/most-favourite-properties` + (passLocationFilter ? getLocationLatLngFilter("", "", activeLocale, locationData) : `?lang=${activeLocale}`);
      default:
        return `/properties` + (passLocationFilter ? getLocationLatLngFilter("", "", activeLocale, locationData) : `?lang=${activeLocale}`);
    }
  };
  const getCarouselClassname = () => {
    if (type === "properties_by_cities_section" && !with_image) {
      return "sm:basis-1/2 md:basis-[36%] lg:basis-[27%] xl:basis-[22%] 2xl:basis-1/5 3xl:basis-1/6";
    } else if (type === "properties_by_cities_section" && with_image) {
      return "basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5";
    } else if (type === "projects_section" || type === "similar_projects_section") {
      return "basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5";
    }
    return "basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5";
  }
  return (
    <div className={`${bgColor}`}>
      <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
        <div className="flex flex-col gap-4 md:gap-6 xl:gap-12">
          <div className="flex items-center justify-center md:justify-between gap-4 md:gap-12">
            <h2 className="max-w-2xl text-xl md:text-2xl lg:text-3xl font-bold text-foreground text-center md:text-start">{translated_title || title}</h2>
            {label && data?.length > 1 && (
              <Link
                href={handleLink()}
                onClick={() => {
                  const lock = getLockValue();
                  if (lock) {
                    dispatch(setLockedFilter(lock));
                  }
                }}
                className="hidden brandColor brandBorder md:flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-2.5 lg:px-5 lg:py-3 text-sm sm:text-base md:text-lg font-semibold shadow-soft-xs transition-all duration-200 hover:brandBg hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t(label)}
                <MdArrowForward className="rtl:rotate-180" />
              </Link>
            )}
          </div>

          <div className="relative">
            <Carousel
              opts={{
                dragFree: true,
                slidesToScroll: "auto",
                ...(isMobile && data.length > 1 ? { loop: true } : {}), // Enable loop for better autoplay experience only when data length > 1
                direction: isRtl ? "rtl" : "ltr",
              }}
              setApi={setApi}
              className="w-full"
              plugins={isMobile && data.length > 1 ? [autoplayPlugin.current] : []} // Only add autoplay plugin on mobile and when data length > 1
              onMouseEnter={isMobile && data.length > 1 ? autoplayPlugin.current.stop : undefined}
              onMouseLeave={isMobile && data.length > 1 ? autoplayPlugin.current.play : undefined}
              onTouchStart={isMobile && data.length > 1 ? autoplayPlugin.current.stop : undefined}
              onTouchEnd={isMobile && data.length > 1 ? () => setTimeout(() => autoplayPlugin.current?.play?.(), 3000) : undefined}
            >
              <CarouselContent containerClassName={isMobile ? "py-4" : "md:!py-0"}>
                {data.map((property) => {
                  return (
                    <CarouselItem
                      key={property?.id || property?.City}
                      className={`
                        ${getCarouselClassname()}
                      ${isMobile ? "flex justify-center" : ""}
                      `}
                    >
                      {/* <PropertyCityCard property={property} /> */}
                      {type === "properties_by_cities_section" && !with_image ? (
                        <CityCard property={property} />
                      ) : type === "properties_by_cities_section" && with_image ?
                        (
                          <PropertyCityCard property={property} />
                        ) : type === "projects_section" ? (
                          <ProjectCardWithSwiper data={property} />
                        ) : type === "similar_projects_section" ? (
                          <ProjectCardWithSwiper data={property} />
                        ) : (
                          <PropertyVerticalCard property={property} />
                        )}
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
              {label && data?.length > 1 && (
                <Link
                  href={handleLink()}
                  onClick={() => {
                    const lock = getLockValue();
                    if (lock) {
                      dispatch(setLockedFilter(lock));
                    }
                  }}
                  className="md:hidden mt-6 md:mt-8 xl:mt-12 w-fit mx-auto brandColor mb-4 brandBorder flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-2.5 text-sm sm:text-base text-nowrap font-semibold shadow-soft-xs transition-all duration-200 hover:brandBg hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t(label)}
                  <MdArrowForward className="rtl:rotate-180" />
                </Link>
              )}
              {isMobile && data?.length > 1 ? (
                <div className="flex justify-center mt-6 md:mt-8 xl:mt-12 gap-4">
                  <CarouselPrevious className={`shrink-0 relative left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${isRtl ? "rotate-180" : ""}`} />
                  <CarouselDots inactiveDotClassName="bg-muted-foreground/30" />
                  <CarouselNext className={`shrink-0 relative left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${isRtl ? "rotate-180" : ""}`} />
                </div>
              ) : data?.length > 4 ? (
                <div className="flex justify-center mt-6 md:mt-8 xl:mt-12 gap-6">
                  <CarouselPrevious className={`relative left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${isRtl ? "rotate-180" : ""}`} />
                  <CarouselDots inactiveDotClassName="bg-muted-foreground/30" />
                  <CarouselNext className={`relative left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${isRtl ? "rotate-180" : ""}`} />
                </div>
              ) : null}
            </Carousel>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeNewSectionTwo;
