"use client";
import { useRef } from "react";
import { ArrowRight } from "lucide-react"; // Zap icon for the title
import { useTranslation } from "../context/TranslationContext";
import { featuredIcon } from "@/assets/svg";
import AnimatedFeaturedCard from "../cards/AnimatedFeaturedCard"; // Import the new component
import FeaturedPropertyHorizontalCard from "../cards/FeaturedPropertyHorizontalCard";
import { getLocationLatLngFilter, withLocale } from "@/utils/helperFunction";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useSSRSafeLocation } from "@/hooks/useSSRSafeLocation";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { setLockedFilter } from "@/redux/slices/propertyListSlice";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselDots,
} from "../ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { useIsMobile } from "@/hooks/use-mobile";

const HomeNewSectionFour = ({
  translated_title,
  title,
  data = [],
  buttonText = "See Featured Properties",
  passLocationFilter = false,
  buttonLink = "/properties/featured-properties",
}) => {
  const t = useTranslation();
  const dispatch = useDispatch();
  // isRTL() reads the persisted LanguageSettings slice during render — same SSR hazard the other sections were converted for.
  const isRtl = useSSRSafeIsRTL();
  const isMobile = useIsMobile(); // Get mobile detection status
  const locationData = useSSRSafeLocation();
  const activeLocale = useActiveLocale();

  // Plain next/link (no locale appended automatically); getLocationLatLngFilter needs its lang/locationData args or it returns an empty {} filter, so the link would claim a location filter but carry none.
  const featuredHref = withLocale(
    buttonLink + (passLocationFilter ? getLocationLatLngFilter("", "1", activeLocale, locationData) : ""),
    activeLocale
  );

  const autoplayPlugin = useRef(
    Autoplay({
      delay: 3000, // 3 seconds delay between slides
      stopOnInteraction: true, // Stop autoplay when user touches/swipes the carousel
      stopOnMouseEnter: false, // Continue autoplay on mouse enter (mobile doesn't have mouse)
      stopOnFocusIn: false, // Continue autoplay when carousel gains focus
      playOnInit: true, // Start autoplay immediately when carousel initializes
    })
  );

  const cards = data.slice(0, 4);
  const rows = [];
  for (let i = 0; i < cards.length; i += 2) {
    rows.push(cards.slice(i, i + 2));
  }

  return (
    <div className="bg-slate-950 text-white">
      <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
        <div className="flex flex-col gap-4 md:gap-6 xl:gap-12">
          {/* Header: stacked/centered on mobile, row + justified-between from md up */}
          <div className="flex flex-col items-center text-center gap-4 md:flex-row md:items-center md:justify-between md:text-start">
            <div className="flex flex-col items-center gap-3 text-center md:flex-row md:items-center md:gap-4 md:text-start">
              <div className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full brandBg p-1 text-white shadow-soft-md">
                {featuredIcon()}
              </div>
              <h2 className="text-xl md:text-2xl lg:text-3xl font-bold">{translated_title || title}</h2>
            </div>
            <Link
              href={featuredHref}
              onClick={() => dispatch(setLockedFilter("featured"))}
              className="inline-flex items-center justify-center gap-2 w-full md:w-auto shrink-0 bg-white text-slate-900 rounded-xl border border-white/20 px-4 py-2.5 lg:px-5 lg:py-3 text-sm sm:text-base md:text-lg font-semibold shadow-soft-sm transition-all duration-200 hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label={t(buttonText)}
            >
              {t(buttonText)}
              <ArrowRight size={16} className={`${isRtl ? "rotate-180" : ""}`} aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile: swiper with indicators */}
          <div className="sm:hidden relative">
            <Carousel
              className="w-full"
              plugins={cards.length > 1 ? [autoplayPlugin.current] : []}
              opts={{
                direction: isRtl ? "rtl" : "ltr",
                slidesToScroll: "auto",
                ...(cards.length > 1 ? { loop: true } : {}),
              }}
              onMouseEnter={cards.length > 1 ? autoplayPlugin.current.stop : undefined}
              onMouseLeave={cards.length > 1 ? autoplayPlugin.current.play : undefined}
              onTouchStart={cards.length > 1 ? autoplayPlugin.current.stop : undefined}
              onTouchEnd={cards.length > 1 ? () => setTimeout(() => autoplayPlugin.current.play(), 3000) : undefined}
            >
              <CarouselContent containerClassName={isMobile ? "py-4" : "md:!py-0"}>
                {cards.map((property) => (
                  <CarouselItem key={property?.id} className="basis-full">
                    <FeaturedPropertyHorizontalCard property={property} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              {cards.length > 1 && (
                <div className="flex justify-center items-center gap-6 mt-6 md:mt-8 xl:mt-12">
                  <CarouselPrevious
                    className={`relative left-0 right-0 h-10 w-10 translate-y-0 border-none bg-white/20 text-white !shadow-none  ${isRtl ? "rotate-180" : ""}`}
                  />
                  <CarouselDots className="z-30 !overflow-x-visible [&>button]:after:!ring-white" inactiveDotClassName="bg-white/40" />
                  <CarouselNext
                    className={`relative left-0 right-0 h-10 w-10 translate-y-0 border-none bg-white/20 text-white !shadow-none  ${isRtl ? "rotate-180" : ""}`}
                  />
                </div>
              )}
            </Carousel>
          </div>

          {/* Tablet/Desktop: rows of 2, 2x2 grid from 2xl */}
          <div className="hidden sm:flex sm:flex-col md:gap-6">
            {rows.map((rowProperties) => (
              <AnimatedFeaturedCard
                key={rowProperties.map((property) => property?.id).join("-")}
                properties={rowProperties}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeNewSectionFour;
