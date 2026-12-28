import {
    AgentSectionSkeleton,
    ArticleSectionSkeleton,
    CircularItemsSkeleton,
    CitiesSkeleton,
    FaqsSkeleton,
    FeaturedProjectsSkeleton,
    FeaturedPropertiesSkeleton,
    MainSwiperSkeleton,
    MapSkeleton,
    MostLikedSkeleton,
    MostViewedSkeleton,
    NearbyPropertiesSkeleton,
    PremiumPropertiesSkeleton,
    ProjectsSkeleton,
    PropertySectionSkeleton,
    UserRecommendationSkeleton
} from '@/components/skeletons/home/index';
import { useActiveCountryId } from '@/hooks/useActiveCountryId';
import { useAuthStatus } from '@/hooks/useAuthStatus';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import { useSSRSafeIsLocationBasedHomepageData } from '@/hooks/useSSRSafeIsLocationBasedHomepageData';
import { useHasRehydrated } from '@/hooks/useHasRehydrated';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { MdInfoOutline } from 'react-icons/md';
import { useTranslation } from '../context/TranslationContext';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { trackAdBannerEventApi } from "@/api/apiRoutes";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from "next/router";
import { getCurrentLocationData, isDemoMode, resolveLocalizedUrl } from "@/utils/helperFunction";
import { setIsLocationBasedHomepageData } from "@/redux/slices/cacheSlice";
import { setLocationAction } from "@/redux/slices/locationSlice";
import {
    homepageSectionsQueryDef,
    homepagePropertySectionsQueryDef,
    homepageProjectSectionsQueryDef,
    homepageOtherSectionsQueryDef,
    homePageMapQueryDef,
    homePageCitiesQueryDef,
    homeAdBannersQueryDef,
    ssrHomepageContextQueryDef,
} from "@/lib/homepageQueries";
import MainSwiper from '../mainswiper/MainSwiper';
const Faqs = dynamic(() => import('../faqs/Faqs'), { loading: () => <FaqsSkeleton /> });

// Specific Dynamic Components with specific Skeletons to prevent CLS
const NearbyPropertiesSection = dynamic(() => import('../homepagesections/HomeNewSectionOne'), { loading: () => <NearbyPropertiesSkeleton /> });
const MostViewedSection = dynamic(() => import('../homepagesections/HomeNewSectionTwo'), { loading: () => <MostViewedSkeleton /> });
const MostLikedSection = dynamic(() => import('../homepagesections/HomeNewSectionTwo'), { loading: () => <MostLikedSkeleton /> });
const FeaturedPropertiesSection = dynamic(() => import('../homepagesections/HomeNewSectionFour'), { loading: () => <FeaturedPropertiesSkeleton /> });
const PremiumPropertiesSection = dynamic(() => import('../homepagesections/PremiumPropertiesSection'), { loading: () => <PremiumPropertiesSkeleton /> });
const ProjectsSection = dynamic(() => import('../homepagesections/HomeNewSectionTwo'), { loading: () => <ProjectsSkeleton /> });
const FeaturedProjectsSection = dynamic(() => import('../homepagesections/PremiumPropertiesSection'), { loading: () => <FeaturedProjectsSkeleton /> });
const CitiesSection = dynamic(() => import('../homepagesections/HomeNewSectionTwo'), { loading: () => <CitiesSkeleton /> });
const AgentsSection = dynamic(() => import('../homepagesections/AgentSwiperSection'), { loading: () => <AgentSectionSkeleton /> });
const ArticlesSection = dynamic(() => import('../homepagesections/HomeNewSectionOne'), { loading: () => <ArticleSectionSkeleton /> });
const CategoriesSection = dynamic(() => import('../homepagesections/HomeNewSectionOne'), { loading: () => <CircularItemsSkeleton /> });
const UserRecommendationsSection = dynamic(() => import('../homepagesections/HomeNewSectionOne'), { loading: () => <UserRecommendationSkeleton /> });
// Leaflet reads `window`/`document` at import time — must stay client-only.
const MapSection = dynamic(() => import('../homepagesections/HomePropertiesOnMap'), { ssr: false, loading: () => <MapSkeleton /> });
const AllPropertiesSection = dynamic(() => import('../homepagesections/AllPropertiesSection'), { ssr: false, loading: () => <PropertySectionSkeleton /> });
const CuratedPropertiesSection = dynamic(() => import('../homepagesections/CuratedSection'), { loading: () => <PropertySectionSkeleton /> });
const CuratedProjectsSection = dynamic(() => import('../homepagesections/CuratedSection'), { loading: () => <ProjectsSkeleton /> });
const HomepageServiceBannerSection = dynamic(() => import('../homepagesections/HomepageServiceBannerSection'), { ssr: false });
const BuildersAgenciesSection = dynamic(() => import('../homepagesections/BuildersAgenciesSection'), { loading: () => <AgentSectionSkeleton /> });

// Mapping section types to API response keys
const SECTION_TYPE_TO_KEY_MAP = {
    // Property sections
    'nearby_properties_section': 'nearby_properties',
    'featured_properties_section': 'featured_properties',
    'most_viewed_properties_section': 'most_viewed_properties',
    'most_liked_properties_section': 'most_liked_properties',
    'premium_properties_section': 'premium_properties',
    // Project sections
    'projects_section': 'projects',
    'featured_projects_section': 'featured_projects',
    // Other sections
    'categories_section': 'categories',
    'agents_list_section': 'agents',
    'articles_section': 'articles',
    'user_recommendations_section': 'user_recommendations',
    'faqs_section': 'faqs',
    'slider_section': 'slider',
    'premium_projects_section': 'premium_projects',
    'curated_properties_section': 'curated_properties',
    'curated_projects_section': 'curated_projects',
    'home_services_section': 'home_services',
    'redevelopment_jv_section': 'redevelopment_jv',
    'builders_list_section': 'builders',
    'agencies_list_section': 'agencies'
};

// Property section types for mapping
const PROPERTY_SECTION_TYPES = [
    'nearby_properties_section',
    'featured_properties_section',
    'most_viewed_properties_section',
    'most_liked_properties_section',
    'premium_properties_section',
    'curated_properties_section'
];

// Project section types for mapping
const PROJECT_SECTION_TYPES = [
    'projects_section',
    'featured_projects_section',
    "premium_projects_section",
    'curated_projects_section'
];

// Other section types for mapping
const OTHER_SECTION_TYPES = [
    'categories_section',
    'agents_list_section',
    'articles_section',
    'user_recommendations_section',
    'faqs_section',
    'slider_section',
    'builders_list_section',
    'agencies_list_section'
];

// Only for eBroker demo purposes
const defaultLocationDetails = {
    latitude: 23.242001,
    longitude: 69.666931,
    formatted_address: "Bhuj, Gujarat, India",
    city: "Bhuj",
    state: "Gujarat",
    country: "India",
    radius: 50,
}


// Default homepage sections fallback to prevent blank render while sections are loading
const DEFAULT_HOMEPAGE_SECTIONS = [
    { id: 9, type: 'nearby_properties_section', title: 'Top Properties', translated_title: 'Top Properties' },
    { id: 3, type: 'categories_section', title: 'Categories', translated_title: 'Categories' },
    { id: 5, type: 'featured_properties_section', title: 'Featured Properties', translated_title: 'Featured Properties' },
    { id: 8, type: 'most_viewed_properties_section', title: 'Most Viewed Properties', translated_title: 'Most Viewed Properties' },
    { id: 1, type: 'agents_list_section', title: 'Top Agents', translated_title: 'Top Agents' },
    { id: 10, type: 'projects_section', title: 'Projects', translated_title: 'Projects' },
    { id: 6, type: 'featured_projects_section', title: 'Featured Projects', translated_title: 'Featured Projects' },
    { id: 13, type: 'properties_by_cities_section', title: 'Nearby Cities', translated_title: 'Nearby Cities' },
    { id: 2, type: 'articles_section', title: 'Articles', translated_title: 'Articles' },
    { id: 4, type: 'faqs_section', title: 'FAQs', translated_title: 'FAQs' },
];

const Home = () => {
    const t = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch()
    const queryClient = useQueryClient()
    const isServer = typeof window === "undefined";
    const [hasMounted, setHasMounted] = useState(false);
    useEffect(() => {
        setHasMounted(true);
    }, []);

    // SSR Homepage Context: pre-resolved server-side (from cookies/request context) so queryKeys match 100% between SSR and initial client hydration
    const { data: ssrContext } = useQuery(ssrHomepageContextQueryDef());

    const hasRehydrated = useHasRehydrated();
    const userSelectedLocation = useSelector(state => state.location);
    const [isLocationInitializing, setIsLocationInitializing] = useState(false);

    // --- Use the custom hook to get reactive login status ---
    const liveIsUserLoggedIn = useAuthStatus();
    const isUserLoggedIn = hasMounted && hasRehydrated ? liveIsUserLoggedIn : (ssrContext?.isUserLoggedIn ?? false);

    useEffect(() => {
        if (!router.isReady || router.pathname !== "/") return
        if (!hasRehydrated) return

        let isActive = true

        const fetchLocation = async () => {
            try {
                await getCurrentLocationData()
            } catch (err) {
                // ❌ DO NOT toast here
                console.warn("Auto location skipped:", err.message)
                if (isDemoMode()) {
                    dispatch(setLocationAction(defaultLocationDetails))
                }
            } finally {
                if (isActive) {
                    setIsLocationInitializing(false)
                }
            }
        }

        // Skip auto-location fetch if user has explicitly set or cleared the location
        if (userSelectedLocation?.isLocationSet || userSelectedLocation?.isLocationCleared) {
            setIsLocationInitializing(false)
            return () => {
                isActive = false
            }
        }

        fetchLocation()

        return () => {
            isActive = false
        }
    }, [router.isReady, router.pathname, hasRehydrated, userSelectedLocation?.isLocationSet, userSelectedLocation?.isLocationCleared])


    const settings = useSelector(state => state.WebSetting?.data);
    const isHomePageLocationAlertEnabled = settings?.homepage_location_alert_status === "1";

    // Persisted Redux read — must go through the SSR-safe hook, otherwise a returning visitor's restored `true` collides with the server's `false`. See the hook's comment.
    const isHomepageDataAvailable = useSSRSafeIsLocationBasedHomepageData();
    // The GSSP resolved lang as cookie -> query -> site's configured default (pages/index.jsx) -> "en" last resort; useActiveLocale reads that same resolved value back from the dehydrated cache (fixed queryKey), so the key always matches the server's, even for non-English-default sites and cookie-origin locales.
    const activeLanguage = useActiveLocale();
    const liveCountryId = useSelector(state => state.CountrySettings?.active_country?.id ?? "");
    const activeCountryId = hasMounted && hasRehydrated ? liveCountryId : (ssrContext?.activeCountryId ?? "");

    // Country switches also drive an async language switch; gating homepage queries on this flag stops them firing once on the stale language and again on the new one — the country's dispatch flips this false first, so both changes settle before any key is (re)fetched.
    const isLanguageLoaded = useSelector(state => state.LanguageSettings?.isLanguageLoaded);


    // Location params for API calls
    const locationParams = {
        latitude: userSelectedLocation?.latitude || "",
        longitude: userSelectedLocation?.longitude || "",
        radius: userSelectedLocation?.radius || ""
    };
    const shouldUseLocationParams = userSelectedLocation?.isLocationSet === true && !isLocationInitializing;

    // On SSR and initial hydration, use the prefetched SSR location params so queryKeys match 100%; once mounted and rehydrated, live user selection takes over.
    const homepageLocationParams = hasMounted && hasRehydrated
        ? (userSelectedLocation?.isLocationCleared ? {} : (shouldUseLocationParams ? locationParams : (ssrContext?.homepageLocationParams || {})))
        : (ssrContext?.homepageLocationParams || {});

    // When location is cleared, remove ALL cached homepage data (old location-based keys and any empty-location cache) so react-query fetches fresh with no location params.
    useEffect(() => {
        if (userSelectedLocation?.isLocationCleared) {
            queryClient.removeQueries({ queryKey: ['homepagePropertySections'] });
            queryClient.removeQueries({ queryKey: ['homepageProjectSections'] });
            queryClient.removeQueries({ queryKey: ['homepageOtherSections'] });
            queryClient.removeQueries({ queryKey: ['homePageMap'] });
        }
    }, [userSelectedLocation?.isLocationCleared]);


    // 1. Fetch Homepage Sections (order/structure)
    const sectionsQuery = useQuery({

        ...homepageSectionsQueryDef({ activeLanguage, activeCountryId }),
        enabled: true,

    });

    // 2. Fetch Property Sections (nearby, featured, most_viewed, most_liked, premium)
    const propertySectionsQuery = useQuery({

        ...homepagePropertySectionsQueryDef({
            homepageLocationParams,
            isUserLoggedIn,
            activeLanguage,
            activeCountryId,
            onLocationAlert: (response) => {
                // Check location data availability - only show alert if user has set a location
                const hasUserLocation = shouldUseLocationParams && homepageLocationParams.latitude && homepageLocationParams.longitude;
                if (response?.data?.location_based_data === false && isHomePageLocationAlertEnabled && hasUserLocation) {
                    handleLocationAlert();
                }
                dispatch(setIsLocationBasedHomepageData(response?.data?.location_based_data));
            },
        }),
        enabled: true,

    });

    // 3. Fetch Project Sections (projects, featured_projects)
    const projectSectionsQuery = useQuery({

        ...homepageProjectSectionsQueryDef({ homepageLocationParams, activeLanguage, activeCountryId }),
        enabled: true,

    });

    // 4. Fetch Other Sections (categories, agents, articles, user_recommendations, faqs, slider)
    const otherSectionsQuery = useQuery({

        ...homepageOtherSectionsQueryDef({ homepageLocationParams, isUserLoggedIn, activeLanguage, activeCountryId }),
        enabled: true,

    });

    // 5. Fetch Map Section Data
    const mapQuery = useQuery({

        ...homePageMapQueryDef({ activeLanguage, activeCountryId }),
        enabled: true,

    });

    // 6. Fetch Cities Section Data
    const citiesQuery = useQuery({

        ...homePageCitiesQueryDef({ activeLanguage, activeCountryId }),
        enabled: true,
    });

    // 7. Fetch Ad Banners
    const addBannersQuery = useQuery(homeAdBannersQueryDef({ activeCountryId }));


    // Handle location alert
    const handleLocationAlert = () => {
        toast(
            <div>
                <p className="font-semibold">{t("locationDataNotAvailable")}</p>
                <p className="text-sm">{t("pleaseChangeLocationOrContinue")}</p>
            </div>,
            {
                icon: <MdInfoOutline className="size-6 shrink-0 primaryColor" />,
            }
        );
    };


    // Get slider data from other sections
    const sliderData = otherSectionsQuery.data?.slider?.data || [];

    // Both conditions required (matches passLocationFilter derivation below) — independent: isHomepageDataAvailable says cached data is location-based, shouldUseLocationParams says live location is actually readable now. Gating on the first alone let homepageLocationParams stay {}, stringifying to "?latitude=undefined&longitude=undefined&radius=undefined", which AllListings reads straight off router.query and forwards to the API.
    const includeLocationInCategoriesLink = shouldUseLocationParams && isHomepageDataAvailable;
    const exploreAllCategoriesLink = (() => {
        const params = new URLSearchParams();
        if (includeLocationInCategoriesLink) {
            const { latitude, longitude, radius } = homepageLocationParams;
            if (latitude) params.set("latitude", latitude);
            if (longitude) params.set("longitude", longitude);
            if (radius) params.set("radius", radius);
        }
        params.set("lang", activeLanguage ?? "");
        return `/all/categories?${params.toString()}`;
    })();

    const getSectionInfo = (type) => {
        switch (type) {
            case "nearby_properties_section":
                return { Component: NearbyPropertiesSection, style: null, buttonText: "exploreMoreListings" };
            case "most_viewed_properties_section":
                return { Component: MostViewedSection, style: null, label: "checkOutMostViewed" };
            case "most_liked_properties_section":
                return { Component: MostLikedSection, style: null, label: "seeMostLiked" };
            case "properties_by_cities_section":
                return { Component: CitiesSection, style: "style_2", label: "exploreCities" };
            case "featured_projects_section":
                return { Component: FeaturedProjectsSection, style: "style_1", buttonLink: `/projects/featured-projects?filters=${encodeURIComponent(btoa(JSON.stringify({ flags: { promoted: 1 }, location: shouldUseLocationParams ? { latitude: homepageLocationParams.latitude, longitude: homepageLocationParams.longitude, radius: homepageLocationParams.radius } : {} })))}&lang=${activeLanguage}`, buttonText: "browseFeaturedProjects" };
            case "user_recommendations_section":
                return { Component: UserRecommendationsSection, style: "style_1", buttonText: "exploreMoreListings" };
            case "categories_section":
                return { Component: CategoriesSection, style: "style_1", buttonLink: exploreAllCategoriesLink, buttonText: "exploreCategories" };
            case "agents_list_section":
                return { Component: AgentsSection, style: null };
            case "articles_section":
                return { Component: ArticlesSection, style: "style_3", buttonLink: "/all/articles", buttonText: "readMoreInsights" };
            case "projects_section":
                return { Component: ProjectsSection, style: "style_4", label: "exploreProjects" };
            case "faqs_section":
                return { Component: Faqs, style: null };
            case "featured_properties_section":
                return { Component: FeaturedPropertiesSection, style: null, buttonText: "seeFeaturedProperties" };
            case "premium_properties_section":
                return { Component: PremiumPropertiesSection, style: null, buttonText: "seeAllPremiumProperties" };
            case "properties_on_map_section":
                return { Component: MapSection, style: null, label: "exploreOnMap" };
            case "premium_projects_section":
                return { Component: FeaturedProjectsSection, style: "style_1", buttonLink: `/projects/?filters=${encodeURIComponent(btoa(JSON.stringify({ flags: { get_all_premium_properties: 1 }, location: shouldUseLocationParams ? { latitude: homepageLocationParams.latitude, longitude: homepageLocationParams.longitude, radius: homepageLocationParams.radius } : {} })))}&lang=${activeLanguage}`, buttonText: "browsePremiumProjects" };
            case "curated_properties_section":
                return { Component: CuratedPropertiesSection, style: null, itemType: "property" };
            case "curated_projects_section":
                return { Component: CuratedProjectsSection, style: null, itemType: "project" };
            case "home_services_section":
                return { Component: HomepageServiceBannerSection, style: null, buttonLink: "/home-services" };
            case "redevelopment_jv_section":
                return { Component: HomepageServiceBannerSection, style: null, buttonLink: "/redevelopment-jv" };
            case "builders_list_section":
                return { Component: BuildersAgenciesSection, style: null, buttonLink: "/developers" };
            case "agencies_list_section":
                return { Component: BuildersAgenciesSection, style: null, buttonLink: "/agencies" };
            default:
                console.warn("Unknown section type:", type);
                return { Component: null, style: null };
        }
    };

    // --- Helper to get the correct skeleton component based on type ---
    const getSkeletonForType = (type) => {
        switch (type) {
            case "nearby_properties_section":
                return NearbyPropertiesSkeleton;
            case "most_viewed_properties_section":
                return MostViewedSkeleton;
            case "most_liked_properties_section":
                return MostLikedSkeleton;
            case "featured_properties_section":
                return FeaturedPropertiesSkeleton;
            case "user_recommendations_section":
                return UserRecommendationSkeleton;
            case "properties_by_cities_section":
                return CitiesSkeleton;
            case "categories_section":
                return CircularItemsSkeleton;
            case "agents_list_section":
                return AgentSectionSkeleton;
            case "articles_section":
                return ArticleSectionSkeleton;
            case "projects_section":
                return ProjectsSkeleton;
            case "premium_properties_section":
                return PremiumPropertiesSkeleton;
            case "featured_projects_section":
                return FeaturedProjectsSkeleton;
            case "properties_on_map_section":
                return MapSkeleton;
            case "curated_projects_section":
                return ProjectsSkeleton;
            // FaqsSkeleton is handled separately at the end
            default:
                return PropertySectionSkeleton; // Fallback to a default skeleton
        }
    };


    const getSectionQueryState = (sectionType) => {
        const dataKey = SECTION_TYPE_TO_KEY_MAP[sectionType];

        if (PROPERTY_SECTION_TYPES.includes(sectionType)) {
            return {
                isLoading: propertySectionsQuery.isLoading,
                data: propertySectionsQuery.data?.[dataKey]?.data
            };
        }

        if (PROJECT_SECTION_TYPES.includes(sectionType)) {
            return {
                isLoading: projectSectionsQuery.isLoading,
                data: projectSectionsQuery.data?.[dataKey]?.data
            };
        }

        if (OTHER_SECTION_TYPES.includes(sectionType)) {
            return {
                isLoading: otherSectionsQuery.isLoading,
                data: otherSectionsQuery.data?.[dataKey]?.data
            };
        }

        if (sectionType === 'properties_on_map_section') {
            return {
                isLoading: mapQuery.isLoading,
                data: mapQuery.data
            };
        }

        if (sectionType === 'properties_by_cities_section') {
            return {
                isLoading: citiesQuery.isLoading,
                data: citiesQuery.data?.data
            };
        }

        if (sectionType === 'home_services_section' || sectionType === 'redevelopment_jv_section') {
            const sectionInfo = otherSectionsQuery.data?.[dataKey];
            return {
                isLoading: otherSectionsQuery.isLoading,
                data: sectionInfo || null
            };
        }

        return { isLoading: false, data: null };
    };



    const allQueriesLoaded =
        !isLocationInitializing &&
        !sectionsQuery.isLoading &&
        !propertySectionsQuery.isLoading &&
        !projectSectionsQuery.isLoading &&
        !otherSectionsQuery.isLoading &&
        !mapQuery.isLoading &&
        !citiesQuery.isLoading;

    useEffect(() => {
        if (!allQueriesLoaded) return;
        const saved = sessionStorage.getItem('__scroll_/');
        if (!saved) return;
        sessionStorage.removeItem('__scroll_/');

        const targetY = parseInt(saved, 10);
        let debounceTimer = null;

        const doScroll = () => {
            window.scrollTo({ top: targetY, behavior: 'instant' });
        };

        // Watch for page-height changes (dynamic sections loading in); scroll once height is stable for 80ms.
        const observer = new ResizeObserver(() => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                observer.disconnect();
                doScroll();
            }, 80);
        });

        observer.observe(document.body);

        // Safety fallback: scroll regardless after 600ms
        const fallback = setTimeout(() => {
            observer.disconnect();
            clearTimeout(debounceTimer);
            doScroll();
        }, 600);

        return () => {
            observer.disconnect();
            clearTimeout(debounceTimer);
            clearTimeout(fallback);
        };
    }, [allQueriesLoaded]);

    const belowSliderAdBanner = addBannersQuery?.data?.find((banner) => banner.placement === "below_slider");
    const aboveFooterAdBanner = addBannersQuery?.data?.find((banner) => banner.placement === "above_footer");
    const homepageSectionsResponse = sectionsQuery.data?.data ?? sectionsQuery.data ?? {};
    const hasLiveSections = Array.isArray(homepageSectionsResponse?.section_data) && homepageSectionsResponse.section_data.length > 0;
    const homepageSections = hasLiveSections
        ? homepageSectionsResponse.section_data
        : DEFAULT_HOMEPAGE_SECTIONS;
    const showMainSwiper = homepageSectionsResponse?.slider_section ?? true;
    const showSearchBox = homepageSectionsResponse?.search_section ?? true;
    const hasAllPropsInSections = homepageSections.some((s) => s.type === "all_properties_section");
    const showAllPropertiesSection = !hasAllPropsInSections && (homepageSectionsResponse?.all_properties_section === true || !hasLiveSections);

    return (
        <section className="">
            {/* SEO */}
            <h1 className="sr-only hidden">
                {process.env.NEXT_PUBLIC_APPLICATION_NAME}
            </h1>

            {/* ===================== */}
            {/* MAIN SWIPER */}
            {/* ===================== */}
            {otherSectionsQuery?.isLoading || (!otherSectionsQuery?.data && !otherSectionsQuery?.isError) ? (
                <MainSwiperSkeleton />
            ) : showMainSwiper ? (
                <MainSwiper slides={sliderData} showSwiper={homepageSectionsResponse?.slider_section !== false} showSearchBox={showSearchBox} />
            ) : null}

            {/* ===================== */}
            {/* BELOW SLIDER AD SLOT */}
            {/* ===================== */}
            {addBannersQuery.isLoading ? (
                <div className={`container mx-auto ${showMainSwiper && showSearchBox ? 'mt-4 xl:mt-12' : 'mt-4'} mb-4 px-4 lg:px-0`}>
                    <div className="w-full aspect-[1920/350]">
                        <Skeleton className="w-full h-full rounded-lg lg:rounded-2xl" />
                    </div>
                </div>
            ) : belowSliderAdBanner ? (
                <div
                    className={`container mx-auto ${showMainSwiper && showSearchBox ? 'mt-4 xl:mt-12' : 'mt-4'} mb-4 px-4 lg:px-0 max-h-[350px] aspect-[1920/350]`}
                    onClick={() => {
                        if (belowSliderAdBanner?.id) {
                            trackAdBannerEventApi(belowSliderAdBanner.id, "click").catch(() => {});
                        }
                        if (belowSliderAdBanner?.external_link_url) {
                            window.open(belowSliderAdBanner.external_link_url, "_blank");
                        } else if (belowSliderAdBanner?.property?.slug_id) {
                            router.push(
                                resolveLocalizedUrl(`/property-details/${belowSliderAdBanner.property.slug_id}`, router)
                            );
                        }
                    }}
                >
                    <ImageWithPlaceholder
                        src={belowSliderAdBanner?.image}
                        alt="Ad Below Slider"
                        width={1920}
                        height={350}
                        className="w-full aspect-[1920/350] cursor-pointer rounded-2xl border border-border shadow-card hover:shadow-card-hover transition-shadow duration-200 object-cover"
                        loading="lazy"
                    />
                </div>
            ) : null}

            {/* ===================== */}
            {/* HOMEPAGE SECTIONS */}
            {/* ===================== */}
            <div className="flex flex-col">
                {homepageSections.map((section, index) => {
                    if (section.type === "slider_section") {
                        const sectionSlides = Array.isArray(section.sliders) && section.sliders.length > 0
                            ? section.sliders
                            : sliderData;
                        return (
                            <MainSwiper
                                key={index}
                                slides={sectionSlides}
                                showSwiper={true}
                                showSearchBox={false}
                            />
                        );
                    }
                    if (section.type === "all_properties_section") {
                        return <AllPropertiesSection key={index} />;
                    }
                    const { Component, label, buttonLink, buttonText, itemType } =
                        getSectionInfo(section.type);

                    if (!Component) return null;

                    const SkeletonComponent = getSkeletonForType(section.type);
                    const { isLoading, data } = getSectionQueryState(section.type);

                    // 1️⃣ Section skeleton (only for THIS section)
                    if (isLoading || (!data && !sectionsQuery.isError && sectionsQuery.isLoading)) {
                        return <SkeletonComponent key={index} />;
                    }

                    // 2️⃣ No data → skip rendering
                    if (!data || (Array.isArray(data) && data.length === 0)) {
                        return null;
                    }

                    // 3️⃣ Special cases
                    if (section.type === "faqs_section") {
                        return (
                            <Component
                                key={index}
                                translated_title={section.translated_title}
                                faqs={data}
                            />
                        );
                    }

                    if (section.type === "properties_by_cities_section") {
                        return (
                            <Component
                                key={index}
                                translated_title={section.translated_title}
                                title={section.title}
                                data={data}
                                index={index}
                                name={section.type}
                                label={label}
                                type={section.type}
                                with_image={citiesQuery.data?.with_image}
                            />
                        );
                    }

                    // 4️⃣ Default section render
                    return (
                        <Component
                            key={index}
                            translated_title={section.translated_title}
                            title={section.title}
                            data={data}
                            index={index}
                            name={section.type}
                            label={label}
                            type={section.type}
                            buttonLink={buttonLink}
                            buttonText={buttonText}
                            itemType={itemType}
                            passLocationFilter={shouldUseLocationParams && isHomepageDataAvailable}
                        />
                    );
                })}

                {/* ===================== */}
                {/* ALL PROPERTIES */}
                {/* ===================== */}
                {showAllPropertiesSection ? <AllPropertiesSection /> : null}
            </div>

            {/* ===================== */}
            {/* ABOVE FOOTER AD */}
            {/* ===================== */}
            {aboveFooterAdBanner && (
                <div
                    className="container mx-auto mb-4 px-4 lg:px-0 lg:mb-[60px]"
                    onClick={() => {
                        if (aboveFooterAdBanner?.id) {
                            trackAdBannerEventApi(aboveFooterAdBanner.id, "click").catch(() => {});
                        }
                        if (aboveFooterAdBanner?.external_link_url) {
                            window.open(aboveFooterAdBanner.external_link_url, "_blank");
                        } else if (aboveFooterAdBanner?.property?.slug_id) {
                            router.push(
                                resolveLocalizedUrl(`/property-details/${aboveFooterAdBanner.property.slug_id}`, router)
                            );
                        }
                    }}
                >
                    <ImageWithPlaceholder
                        src={aboveFooterAdBanner.image}
                        alt="Ad Above Footer"
                        width={1920}
                        height={350}
                        className="w-full aspect-[1920/350] cursor-pointer rounded-2xl border border-border shadow-card hover:shadow-card-hover transition-shadow duration-200 object-cover"
                        loading="lazy"
                    />
                </div>
            )}
        </section>
    );

};

export default Home;