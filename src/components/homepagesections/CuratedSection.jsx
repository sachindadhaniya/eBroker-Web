import { useRef } from 'react';
import PropertyVerticalCard from '../cards/PropertyVerticalCard';
import ProjectCardWithSwiper from '../cards/ProjectCardWithSwiper';
import { useTranslation } from '../context/TranslationContext';
import { MdArrowForward } from 'react-icons/md';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';
import { useIsMobile } from '@/hooks/use-mobile';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselDots } from '../ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import CustomLink from '../context/CustomLink';

const SEE_ALL_LINK = {
    property: '/properties/curated-properties',
    project: '/projects/curated-projects',
};

const CuratedSection = ({ translated_title, title, data, itemType }) => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL();
    const isMobile = useIsMobile();
    const items = (data || []).slice(0, 10);
    const hasMore = (data?.length || 0) > items.length;

    const autoplayPlugin = useRef(
        Autoplay({
            delay: 3000,
            stopOnInteraction: true,
            stopOnMouseEnter: false,
            stopOnFocusIn: false,
            playOnInit: true,
        })
    );

    if (items.length === 0) return null;

    const renderCard = (item, index) =>
        itemType === "project" ? (
            <ProjectCardWithSwiper
                key={`${item?.id}-${index}` || `curated-project-${index}`}
                data={item}
            />
        ) : (
            <PropertyVerticalCard
                key={`${item?.id}-${index}` || `curated-property-${index}`}
                property={item}
            />
        );

    return (
        <section className="bg-background">
            <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
                <div className="flex flex-col gap-4 md:gap-6 xl:gap-12">
                    <div className="flex items-center justify-center md:justify-between gap-4 md:gap-12">
                        <h2 className="max-w-2xl text-xl md:text-2xl lg:text-3xl font-bold text-foreground text-center md:text-start">
                            {translated_title || title}
                        </h2>
                        <CustomLink
                            href={SEE_ALL_LINK[itemType]}
                            className="hidden brandColor brandBorder md:flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-2.5 lg:px-5 lg:py-3 text-sm sm:text-base md:text-lg font-semibold shadow-soft-xs transition-all duration-200 hover:brandBg hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("seeAll")}
                            <MdArrowForward className={`${isRtl ? "rotate-180" : ""}`} />
                        </CustomLink>
                    </div>

                    {/* Mobile Swiper (below lg breakpoint) */}
                    <div className="lg:hidden">
                        <Carousel
                            className="w-full"
                            plugins={isMobile && items.length > 1 ? [autoplayPlugin.current] : []}
                            opts={{
                                dragFree: true,
                                slidesToScroll: "auto",
                                ...(isMobile && items.length > 1 ? { loop: true } : {}),
                                direction: isRtl ? "rtl" : "ltr",
                            }}
                            onMouseEnter={isMobile && items.length > 1 ? autoplayPlugin.current.stop : undefined}
                            onMouseLeave={isMobile && items.length > 1 ? autoplayPlugin.current.play : undefined}
                            onTouchStart={isMobile && items.length > 1 ? autoplayPlugin.current.stop : undefined}
                            onTouchEnd={isMobile && items.length > 1 ? () => setTimeout(() => autoplayPlugin.current.reset(), 1000) : undefined}
                        >
                            <CarouselContent className={isMobile ? "-ms-8" : ""} containerClassName={isMobile ? "py-4" : "md:!py-0"}>
                                {items.map((item, index) => (
                                    <CarouselItem
                                        key={item?.id || index}
                                        className={`basis-[85%] sm:basis-1/2 md:basis-1/3 ${isMobile ? "flex justify-center" : ""}`}
                                    >
                                        {renderCard(item, index)}
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            {items.length > 1 && (
                                <div className="flex justify-center gap-6 mt-6 md:mt-8 xl:mt-12">
                                    <CarouselPrevious className={`relative shrink-0 left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${isRtl ? "rotate-180" : ""}`} />
                                    <CarouselDots inactiveDotClassName="bg-muted-foreground/30" />
                                    <CarouselNext className={`relative shrink-0 left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${isRtl ? "rotate-180" : ""}`} />
                                </div>
                            )}
                        </Carousel>
                    </div>

                    {/* Desktop Grid (lg breakpoint and up) */}
                    <div className="hidden lg:grid lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {items.map((item, index) => renderCard(item, index))}
                    </div>

                    {hasMore && (
                        <CustomLink
                            href={SEE_ALL_LINK[itemType]}
                            className="md:hidden mt-6 md:mt-8 xl:mt-12 w-fit mx-auto brandColor brandBorder flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-2.5 text-sm sm:text-base text-nowrap font-semibold shadow-soft-xs transition-all duration-200 hover:brandBg hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("seeAll")}
                            <MdArrowForward className={`${isRtl ? "rotate-180" : ""}`} />
                        </CustomLink>
                    )}
                </div>
            </div>
        </section>
    );
};

export default CuratedSection;
