'use client';
import { ArrowRight } from 'lucide-react'; // Example icons
import { useTranslation } from '../context/TranslationContext';
import PropertyVerticalCard from '../cards/PropertyVerticalCard';
import { useDispatch } from 'react-redux';
import { setLockedFilter } from '@/redux/slices/propertyListSlice';
import CategoryCard from '../cards/CategoryCard';
import PremiumPropertyCard from '../cards/PremiumPropertyCard';
import PropertyHorizontalCard from '../cards/PropertyHorizontalCard';
import ArticlesSection from './ArticlesSection';
import CustomLink from '../context/CustomLink';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselDots } from '../ui/carousel';
import Autoplay from 'embla-carousel-autoplay'; // Import autoplay plugin
import { useIsMobile } from '@/hooks/use-mobile'; // Import mobile detection hook
import { useRef } from 'react'; // Import useRef for plugin instance
import { getLocationLatLngFilter, withLocale } from '@/utils/helperFunction';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';
import { useSSRSafeLocation } from '@/hooks/useSSRSafeLocation';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import Link from 'next/link';

// Define background colors using correct Tailwind arbitrary value syntax
const primarySectionColor = "primaryBgLight";
const secondarySectionColor = "bg-background";

// Define a mapping from section type to background color class
// Only include types that should have the primary color
const SECTION_BG_CONFIG = {
    "categories_section": primarySectionColor,
    "premium_properties_section": primarySectionColor,
    "nearby_properties_section": secondarySectionColor,
    "articles_section": secondarySectionColor,
    // Types not listed will use the default (secondary)
};

const HomeNewSectionOne = ({ translated_title, title, data = [], buttonText = "Explore More Listings", buttonLink = "/properties", name, passLocationFilter }) => {
    const t = useTranslation();
    const dispatch = useDispatch();
    const isMobile = useIsMobile(); // Get mobile detection status

    // isRTL() reaches into the persisted LanguageSettings slice at render time, same hazard as the city read below — a247fe1 converted the other sections but not this one.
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

    // Reading state.location straight from Redux put the persisted city into the heading on the client's first render, while the server (no persisted state) rendered the bare title. The SSR-safe hook returns {} until mount so both sides agree, then the city appears via a normal post-mount update.
    const locationData = useSSRSafeLocation();
    const userPreferedLocation = locationData?.city;
    const activeLocale = useActiveLocale();

    const rawTitle = String(translated_title || title || "").trim();
    const sectionTitle = name === "nearby_properties_section"
        ? (userPreferedLocation
            ? `${rawTitle} ${userPreferedLocation}` // {title} in {userPreferedLocation}; in will be included in dynamic translated title
            : rawTitle.replace(/\s+in\s*$/i, ""))
        : rawTitle;

    // The explore button below is a plain next/link, not CustomLink, so nothing appends the locale — those hrefs rendered with no lang at all (/properties/, /all/articles/). Built explicitly here, only when the base doesn't already carry one: the featured/premium project links arrive from Home.jsx with lang already baked in.
    const exploreHref = (() => {
        // passLocationFilter is false on the server and first client render, so this branch only runs post-mount (same gate as the section title, so it can't affect hydration). locationData/locale must be passed through: getLocationLatLngFilter("", "") with those args defaulted returned an empty {} filter, silently dropping the location filter despite passLocationFilter being true.
        const base = name === "nearby_properties_section" && passLocationFilter
            ? `${buttonLink}${getLocationLatLngFilter("", "", activeLocale, locationData)}`
            : buttonLink;

        return withLocale(base, activeLocale);
    })();

    const sectionType = name;

    // Look up the background color, default to secondary if not found
    const bgColor = SECTION_BG_CONFIG[sectionType] || secondarySectionColor;

    // Filter data for categories section if needed
    // const displayData = sectionType === "categories_section"
    //     ? data.filter(category => category.properties_count > 0)
    //     : data;
    const displayData = data;

    const renderMobileCarousel = () => {
        if (sectionType === "user_recommendations_section") {
            return (
                <div className="relative">
                    <Carousel
                        className="w-full"
                        plugins={isMobile && displayData.length > 1 ? [autoplayPlugin.current] : []} // Only add autoplay plugin on mobile and when data length > 1
                        opts={{
                            dragFree: true,
                            slidesToScroll: "auto",
                            ...(isMobile && displayData.length > 1 ? { loop: true } : {}), // Enable loop for better autoplay experience only when data length > 1
                            direction: isRtl ? "rtl" : "ltr"
                        }}
                        // Autoplay control events - only active on mobile devices and when data length > 1
                        onMouseEnter={isMobile && displayData.length > 1 ? autoplayPlugin.current.stop : undefined}
                        onMouseLeave={isMobile && displayData.length > 1 ? autoplayPlugin.current.play : undefined}
                        onTouchStart={isMobile && displayData.length > 1 ? autoplayPlugin.current.stop : undefined}
                        onTouchEnd={isMobile && displayData.length > 1 ? () => setTimeout(() => autoplayPlugin.current.play(), 3000) : undefined}
                    >
                        <CarouselContent containerClassName={isMobile ? "py-4" : ""}>
                            {displayData.slice(0, 4).map((element) => (
                                <CarouselItem key={element?.id} className={`basis-full sm:basis-1/2 md:basis-1/3 ${isMobile ? "flex justify-center" : ""}`}>
                                    <PropertyVerticalCard property={element} />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        {name === "user_recommendations_section" && data.length > 4 && (
                            <div className="text-center">
                                <CustomLink href={buttonLink} className="mt-6 md:mt-8 xl:mt-12 inline-flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 border border-border bg-card rounded-xl text-foreground text-sm sm:text-base font-semibold shadow-soft-xs hover:brandBg hover:text-white hover:border-transparent transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    {t(buttonText)}
                                    <ArrowRight size={16} className={`${isRtl ? "rotate-180" : ""}`} />
                                </CustomLink>
                            </div>
                        )}
                        <div className="flex justify-center gap-6 mt-6 md:mt-8 xl:mt-12">
                            <CarouselPrevious className="relative left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" />
                            <CarouselDots inactiveDotClassName="bg-muted-foreground/30" />
                            <CarouselNext className="relative left-0 right-0 h-10 w-10 translate-y-0 border border-border bg-card text-foreground shadow-soft-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" />
                        </div>
                    </Carousel>
                </div>
            );
        } else if (sectionType === "articles_section") {
            return (
                <div className="mx-auto">
                    <ArticlesSection data={displayData} />
                </div>
            );
        } else {
            const gridItems = sectionType === "categories_section" ? displayData : displayData.slice(0, 10);
            return (
                <Carousel
                    className="w-full"
                    plugins={isMobile && displayData?.length > 1 ? [autoplayPlugin.current] : []} // Only add autoplay plugin on mobile and when data length > 1
                    opts={{
                        dragFree: true,
                        slidesToScroll: "auto",
                        ...(isMobile && displayData?.length > 1 ? { loop: true } : {}), // Enable loop for better autoplay experience only when data length > 1
                        direction: isRtl ? "rtl" : "ltr",
                    }}
                    // Autoplay control events - only active on mobile devices and when data length > 1
                    onMouseEnter={isMobile && displayData?.length > 1 ? autoplayPlugin.current.stop : undefined}
                    onMouseLeave={isMobile && displayData?.length > 1 ? autoplayPlugin.current.play : undefined}
                    onTouchStart={isMobile && displayData?.length > 1 ? autoplayPlugin.current.stop : undefined}
                    onTouchEnd={isMobile && displayData?.length > 1 ? () => setTimeout(() => autoplayPlugin.current.reset(), 1000) : undefined}
                >
                    <CarouselContent className={isMobile && sectionType !== "categories_section" ? "-ms-8" : ""} containerClassName={isMobile ? "py-4" : "md:!py-0"}>
                        {gridItems?.map((element) => (
                            <CarouselItem key={element.id} className={`${sectionType === "categories_section" ? "basis-1/2 md:basis-1/3 lg:basis-1/4" : "basis-[85%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 " + (isMobile ? "flex justify-center" : "")} `}>
                                {sectionType === "featured_projects_section" ? (
                                    <PremiumPropertyCard property={element} />
                                ) : sectionType === "categories_section" ? (
                                    <CategoryCard category={element} passLocationFilter={passLocationFilter} />
                                ) : (
                                    <PropertyVerticalCard property={element} />
                                )}
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
            );
        }
    };

    const renderDesktopGrid = () => {
        if (sectionType === "user_recommendations_section") {
            return (
                <div className="grid grid-cols-2 gap-6 justify-center mx-auto">
                    {displayData.slice(0, 4).map((element) => (
                        <PropertyHorizontalCard property={element} key={element?.id} />
                    ))}
                </div>
            );
        } else if (sectionType === "articles_section") {
            return (
                <ArticlesSection data={displayData} />
            );
        } else {
            const gridItems = sectionType === "categories_section" ? displayData : displayData.slice(0, 10);

            return (
                <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 place-content-center">
                    {gridItems?.map((element) => {
                        if (sectionType === "featured_projects_section") {
                            return <PremiumPropertyCard property={element} key={element?.id} />;
                        }
                        if (sectionType === "categories_section") {
                            return <CategoryCard category={element} key={element?.id} passLocationFilter={passLocationFilter} />;
                        } else {
                            return <PropertyVerticalCard property={element} key={element?.id} />;
                        }
                    })}
                </div>
            );
        }
    };

    const renderContent = () => {
        return (
            <>
                {/* Mobile Carousel (visible only on screens smaller than md) */}
                <div className="w-full block md:hidden">
                    {renderMobileCarousel()}
                </div>

                {/* Desktop Grid (visible only on md screens and larger) */}
                <div className="w-full hidden md:block">
                    {renderDesktopGrid()}
                </div>
            </>
        );
    };
    return (
        <div className={`${bgColor}`}> {/* Use the looked-up color */}
            <div className='container mx-auto px-4 py-5 md:py-10 lg:py-[60px]'>
                <div className='flex flex-col gap-4 md:gap-6 xl:gap-12 items-center'>

                    {/* Section Title */}
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-center text-foreground max-w-2xl mx-auto">{sectionTitle}</h2>

                    {renderContent()}

                    {/* Explore More Button */}
                    {buttonText && buttonLink && name !== "user_recommendations_section" && (displayData.length > 1) && (
                        <div className="text-center">
                            <Link
                                href={exploreHref}
                                onClick={() => {
                                    if (name === "nearby_properties_section") {
                                        dispatch(setLockedFilter("location"));
                                    }
                                }}
                                className="inline-flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 border border-border bg-card rounded-xl text-foreground text-sm sm:text-base font-semibold shadow-soft-xs hover:brandBg hover:text-white hover:border-transparent transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

export default HomeNewSectionOne;
