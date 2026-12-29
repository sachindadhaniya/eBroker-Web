"use client";
import { useRef, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import AgentProfileCard from "@/components/cards/AgentProfileCard";
import { MdArrowForward, MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { useTranslation } from "../context/TranslationContext";
import CustomLink from "../context/CustomLink";
import { useIsMobile } from "@/hooks/use-mobile";
import Autoplay from "embla-carousel-autoplay";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";

const AgentSwiperSection = ({ translated_title, title, data = [] }) => {
  const t = useTranslation();
  const isMobile = useIsMobile();
  const isRtl = useSSRSafeIsRTL();
  const [api, setApi] = useState(null);
  const autoplayPlugin = useRef(
    Autoplay({
      delay: 3000, // 3 seconds delay between slides
      stopOnInteraction: true, // Stop autoplay when user touches/swipes the carousel
      stopOnMouseEnter: false, // Continue autoplay on mouse enter (mobile doesn't have mouse)
      stopOnFocusIn: false, // Continue autoplay when carousel gains focus
      playOnInit: true, // Start autoplay immediately when carousel initializes
    })
  );

  return (
    <div className="bg-background">
      <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
        <div className="primaryBgLight border border-border/60 px-4 py-5 md:py-10 lg:py-[60px] md:px-[55px] lg:px-[75px] rounded-2xl shadow-soft-sm">
          <div className="w-full flex flex-col gap-4 md:gap-6 xl:gap-12 items-center relative">
            <h2 className="mx-auto max-w-2xl text-xl md:text-2xl lg:text-3xl font-bold text-center text-foreground">
              {translated_title || title}
            </h2>
            <Carousel
              opts={{
                dragFree: true,
                slidesToScroll: "auto",
                ...(isMobile && data?.length > 1 ? { loop: true } : {}), // Enable loop for better autoplay experience only when data length > 1
                direction: isRtl ? "rtl" : "ltr",
              }}
              className="w-full relative"
              plugins={isMobile && data?.length > 1 ? [autoplayPlugin.current] : []} // Only add autoplay plugin on mobile and when data length > 1
              onMouseEnter={isMobile && data?.length > 1 ? autoplayPlugin.current.stop : undefined}
              onMouseLeave={isMobile && data?.length > 1 ? autoplayPlugin.current.play : undefined}
              onTouchStart={isMobile && data?.length > 1 ? autoplayPlugin.current.stop : undefined}
              onTouchEnd={isMobile && data?.length > 1 ? () => setTimeout(() => autoplayPlugin.current.play(), 3000) : undefined}
              setApi={setApi}
            >
              <CarouselContent containerClassName={isMobile ? "py-4" : "md:!py-0"}>
                {data.map((agent) => (
                  <CarouselItem
                    key={agent?.id}
                    className={`ps-6 sm:basis-1/2 lg:basis-1/3 2xl:basis-1/4 ${isMobile ? "flex justify-center" : ""}`}
                  >
                    <AgentProfileCard agent={agent} showChatAppointment={false} />
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>

          {data?.length > 1 && (
            <div className="flex justify-center">
              <CustomLink
                href="/all/agents"
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 lg:px-5 lg:py-3 text-sm sm:text-base md:text-lg font-semibold text-primary-foreground shadow-soft-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t("findYourAgent")}
              <MdArrowForward className={`${isRtl ? "rotate-180" : ""}`} />
            </CustomLink>
          </div>)}
          {isMobile && data?.length > 1 ? (
            <>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  isRtl ? api?.scrollNext() : api?.scrollPrev();
                }}
                className="shrink-0 carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 -start-2 md:start-4 h-10 md:h-12 w-10 md:w-12 bg-card text-foreground rounded-xl shadow-soft-md border border-border opacity-90 hover:opacity-100 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="PrevSlideBtn"
              >
                <MdKeyboardArrowLeft className="h-6 w-6 md:h-7 md:w-7 text-foreground" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  isRtl ? api?.scrollPrev() : api?.scrollNext();
                }}
                className="shrink-0 carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 -end-2 md:end-4 h-10 md:h-12 w-10 md:w-12 bg-card text-foreground rounded-xl shadow-soft-md border border-border opacity-90 hover:opacity-100 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="NextSlideBtn"
              >
                <MdKeyboardArrowRight className="h-6 w-6 md:h-7 md:w-7 text-foreground" />
              </button>
            </>
          ) : data?.length > 4 ? (
            <>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  isRtl ? api?.scrollNext() : api?.scrollPrev();
                }}
                className="carousel-arrow carousel-arrow-prev absolute top-1/2 -translate-y-1/2 start-0 h-10 md:h-14 w-10 bg-card text-foreground rounded-xl shadow-soft-md border border-border opacity-90 hover:opacity-100 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="PrevSlideBtn"
              >
                <MdKeyboardArrowLeft className="h-6 w-6 md:h-7 md:w-7 text-foreground" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  isRtl ? api?.scrollPrev() : api?.scrollNext();
                }}
                className="carousel-arrow carousel-arrow-next absolute top-1/2 -translate-y-1/2 end-0 h-10 md:h-14 w-10 bg-card text-foreground rounded-xl shadow-soft-md border border-border opacity-90 hover:opacity-100 flex items-center justify-center z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="NextSlideBtn"
              >
                <MdKeyboardArrowRight className="h-6 w-6 md:h-7 md:w-7 text-foreground" />
              </button>
            </>
          ) : null}
        </div>

      </div>
      </div>
    </div>
  );
};

export default AgentSwiperSection;
