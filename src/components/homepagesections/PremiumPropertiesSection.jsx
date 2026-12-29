'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { setLockedFilter } from '@/redux/slices/propertyListSlice';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from '../context/TranslationContext';
import PremiumPropertyCard from '../cards/PremiumPropertyCard';
import CustomLink from '../context/CustomLink';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselDots } from '../ui/carousel';
import { getBgColorConfig, getLocationLatLngFilter, withLocale } from '@/utils/helperFunction';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';
import { useSSRSafeLocation } from '@/hooks/useSSRSafeLocation';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import { useIsMobile } from '@/hooks/use-mobile';
import Autoplay from 'embla-carousel-autoplay';

const PremiumPropertiesSection = ({
    translated_title,
    title,
    data = [],
    buttonText = "See All Premium Properties",
    buttonLink = "/properties/",
    type,
    passLocationFilter = false,
}) => {
    const t = useTranslation();
    const dispatch = useDispatch();

    const isMobile = useIsMobile();
    // isRTL() reads the persisted LanguageSettings slice during render — same SSR hazard the other sections were converted for.
    const isRtl = useSSRSafeIsRTL();
    const locationData = useSSRSafeLocation();
    const activeLocale = useActiveLocale();

    const getSectionConfig = () => {
        switch (type) {
            case "featured_properties_section":
                return {
                    lock: "featured",
                    defaultLink: "/properties/",
                    filterQuery: "?filters=" + btoa(JSON.stringify({ flags: { promoted: 1 } })),
                    locationFilter: getLocationLatLngFilter("", "1", activeLocale, locationData)
                };
            case "premium_projects_section":
                return {
                    lock: "premium",
                    defaultLink: "/projects/",
                    filterQuery: "?filters=" + btoa(JSON.stringify({ flags: { get_all_premium_properties: 1 } })),
                    locationFilter: ""
                };
            case "featured_projects_section":
                return {
                    lock: "featured",
                    defaultLink: "/projects/",
                    filterQuery: "?filters=" + btoa(JSON.stringify({ flags: { promoted: 1 } })),
                    locationFilter: ""
                };
            case "premium_properties_section":
            default:
                return {
                    lock: "premium",
                    defaultLink: "/properties/",
                    filterQuery: "?filters=" + btoa(JSON.stringify({ flags: { get_all_premium_properties: 1 } })),
                    locationFilter: getLocationLatLngFilter("1", "", activeLocale, locationData)
                };
        }
    };

    const config = getSectionConfig();
    // withLocale: the defaultLink + filterQuery branch produces an href with no lang (renders through a plain next/link); the buttonLink branch already carries one from Home.jsx, which withLocale leaves alone.
    const finalLink = withLocale(
        buttonLink && buttonLink.includes('?')
            ? buttonLink
            : ((buttonLink || config.defaultLink) + (passLocationFilter && config.locationFilter ? config.locationFilter : config.filterQuery)),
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


    // Only display up to 8 properties for this layout
    const displayData = data.slice(0, 8);
    // const bgColor = bgColorConfig[type] || "bg-white";
    const bgColor = getBgColorConfig(type);
    // If we don't have any properties, don't render the section
    if (!displayData.length) {
        return null;
    }



    return (
        <div className={`${bgColor}`}>
            <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
                <div className="flex flex-col gap-4 md:gap-6 xl:gap-12">
                    {/* Section Title */}
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-center text-foreground">{translated_title || title}</h2>
                    {/* Mobile Carousel (visible only up to md breakpoint) */}
                    <div className="lg:hidden relative">
                        <Carousel
                            className="w-full"
                            plugins={isMobile && displayData.length > 1 ? [autoplayPlugin.current] : []}
                            onMouseEnter={isMobile && displayData.length > 1 ? autoplayPlugin.current.stop : undefined}
                            onMouseLeave={isMobile && displayData.length > 1 ? autoplayPlugin.current.play : undefined}
                            onTouchStart={isMobile && displayData.length > 1 ? autoplayPlugin.current.stop : undefined}
                            onTouchEnd={isMobile && displayData.length > 1 ? () => setTimeout(() => autoplayPlugin.current.play(), 3000) : undefined}
                            opts={{
                                direction: isRtl ? "rtl" : "ltr",
                                slidesToScroll: "auto",
                                ...(displayData.length > 1 ? { loop: true } : {}), // Enable loop only when data length > 1
                            }}
                        >
                            <CarouselContent containerClassName={isMobile ? "py-4" : "md:!py-0"}>
                                {displayData.map((property, index) => (
                                    <CarouselItem key={property?.id || index} className="basis-full sm:basis-1/2">
                                        <div className="h-full">
                                            <PremiumPropertyCard property={property} type={type} />
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            {buttonText && buttonLink && data.length > displayData.length && (
                                <div className="mt-6 md:mt-8 xl:mt-12 md:hidden text-center">
                                    <Link
                                        href={finalLink}
                                        onClick={() => {
                                            if (config.lock) {
                                                dispatch(setLockedFilter(config.lock));
                                            }
                                        }}
                                        className="inline-flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 border border-border bg-card rounded-xl text-foreground text-sm sm:text-base font-semibold shadow-soft-xs hover:brandBg hover:text-white hover:border-transparent transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {t(buttonText)}
                                        <ArrowRight size={16} className={`${isRtl ? "rotate-180" : ""}`} />
                                    </Link>
                                </div>
                            )}
                            {data?.length > 1 && (
                                <div className="flex justify-center gap-6 mt-6 md:mt-8 xl:mt-12">
                                    <CarouselPrevious className={`relative shrink-0 left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${isRtl ? "rotate-180" : ""}`} />
                                    <CarouselDots inactiveDotClassName="bg-muted-foreground/30" />
                                    <CarouselNext className={`relative shrink-0 left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${isRtl ? "rotate-180" : ""}`} />
                                </div>
                            )}
                        </Carousel>
                    </div>
                    {/* Desktop Grid Layout (hidden on mobile, visible from lg breakpoint) */}
                    <div className="hidden lg:grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                        {displayData.map((property, index) => (
                            <div key={property?.id || index} className="h-full">
                                <PremiumPropertyCard property={property} type={type} />
                            </div>
                        ))}
                    </div>
                    {/* Explore More Button */}
                    {buttonText && buttonLink && data?.length > displayData.length && (
                        <div className="hidden md:block text-center">
                            <Link
                                href={finalLink}
                                onClick={() => {
                                    if (config.lock) {
                                        dispatch(setLockedFilter(config.lock));
                                    }
                                }}
                                className="inline-flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 border border-border bg-card rounded-xl text-foreground text-sm sm:text-base md:text-lg font-semibold shadow-soft-xs hover:brandBg hover:text-white hover:border-transparent transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t(buttonText)}
                                <ArrowRight size={16} className={`${isRtl ? "rotate-180" : ""}`} />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PremiumPropertiesSection;