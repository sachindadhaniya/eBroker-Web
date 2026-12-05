import Link from 'next/link';
import { useState, useMemo } from 'react';
import { useTranslation } from '../context/TranslationContext';
import { buildPropertyApiParams } from '@/utils/helperFunction';
import { MdArrowDownward, MdArrowForward } from 'react-icons/md';
import PropertyVerticalCard from '../cards/PropertyVerticalCard';
import { useInfiniteQuery } from '@tanstack/react-query';
import * as api from "@/api/apiRoutes";
import { useSelector } from 'react-redux';
import CustomLink from '../context/CustomLink';
import { Skeleton } from '@/components/ui/skeleton';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';
import { useActiveLocale } from "@/hooks/useActiveLocale";

const AllPropertiesSection = () => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL();

    const userSelectedLocation = useSelector(state => state.location);
    const language = useActiveLocale();
    const locationData = useSelector((state) => state.location);
    const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);

    const limit = 15;

    const filters = {
        city: locationData?.city ? locationData.city : "",
        state: locationData?.state ? locationData.state : "",
        country: locationData?.country ? locationData.country : "",
        latitude: locationData?.latitude,
        longitude: locationData?.longitude,
        radius: (locationData?.radius ? parseInt(locationData.radius) : undefined),
    };

    // Use React Query's useInfiniteQuery for pagination
    const {
        data,
        isLoading,
        isFetchingNextPage,
        hasNextPage,
        fetchNextPage,
        error
    } = useInfiniteQuery({
        queryKey: [
            'allProperties',
            userSelectedLocation?.latitude,
            userSelectedLocation?.longitude,
            userSelectedLocation?.radius,
            language,
            activeCountryId
        ],
        queryFn: async ({ pageParam = 0 }) => {

            const apiParams = buildPropertyApiParams(filters, {
                limit,
                offset: pageParam,
            });

            const response = await api.getPropertyListApi(apiParams);
            return {
                data: response?.data || [],
                total: response?.total || 0,
                nextOffset: pageParam + limit
            };
        },
        getNextPageParam: (lastPage, allPages) => {
            // Calculate total loaded items
            const totalLoaded = allPages.reduce((acc, page) => acc + page.data.length, 0);
            // Return next offset if there are more items, otherwise undefined
            return totalLoaded < lastPage.total ? lastPage.nextOffset : undefined;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });

    // Flatten all pages into a single properties array
    const properties = useMemo(() => {
        return data?.pages?.flatMap((page) => page.data) || [];
    }, [data]);

    // Get total items from the first page
    const totalItems = data?.pages?.[0]?.total || 0;

    const handleLoadMore = () => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    };
    // Show loading state during initial load
    if (isLoading) {
        return (
            <section className="bg-background min-h-[1756px]">
                <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
                    <div className="flex flex-col gap-4 md:gap-6 xl:gap-12">
                        <div className="flex items-center justify-center md:justify-between gap-4 md:gap-12">
                            <Skeleton className="h-8 w-48" />
                            <div className="hidden md:block">
                                <Skeleton className="h-12 w-48" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {[...Array(limit)].map((_, i) => (
                                <div key={i} className="flex flex-col h-[452px] overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                                    <Skeleton className="h-[250px] w-full rounded-t-2xl" />
                                    <div className="p-4">
                                        <Skeleton className="h-5 w-3/4 mb-2" />
                                        <Skeleton className="h-4 w-1/2 mb-3" />
                                    </div>
                                    <div className="flex-grow" />
                                    <div className="border-t border-border py-3">
                                        <div className="grid grid-cols-4 gap-2 px-2">
                                            <Skeleton className="h-4 w-full" />
                                            <Skeleton className="h-4 w-full" />
                                            <Skeleton className="h-4 w-full" />
                                            <Skeleton className="h-4 w-full" />
                                        </div>
                                    </div>
                                    <div className="h-[70px] p-4 flex items-center justify-between">
                                        <Skeleton className="h-6 w-24" />
                                        <Skeleton className="h-8 w-20 rounded-full" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    // Show error state if needed
    if (error) {
        return (
            <section className="bg-background">
                <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
                    <div className="text-center py-12">
                        <p className="text-destructive">{t("errorLoadingProperties")}</p>
                    </div>
                </div>
            </section>
        );
    }
    if (properties.length === 0) {
        return null; // Don't render the section if there are no properties
    }

    return (
        <section className="bg-background">
            <div className="container mx-auto px-4 py-5 md:py-10 lg:py-[60px]">
                <div className="flex flex-col gap-4 md:gap-6 xl:gap-12">
                    <div className="flex items-center justify-center md:justify-between gap-4 md:gap-12">
                        <h2 className="max-w-2xl text-xl md:text-2xl lg:text-3xl font-bold text-foreground text-center md:text-start">{t("allProperties")}</h2>
                        <CustomLink
                            href={"/properties"}
                            className="hidden brandColor brandBorder md:flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-2.5 lg:px-5 lg:py-3 text-sm sm:text-base md:text-lg font-semibold shadow-soft-xs transition-all duration-200 hover:brandBg hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("exploreAllProperties")}
                            <MdArrowForward className={`${isRtl ? "rotate-180" : ""}`} />
                        </CustomLink>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {properties?.map((property, index) => (
                            <PropertyVerticalCard
                                key={`${property?.id}-${index}` || `property-${index}`}
                                property={property}
                            />
                        ))}
                    </div>

                    {/* Load More Button - only show if there are more items */}
                    {hasNextPage && properties.length > 0 && (
                        <button
                            className="mt-6 md:mt-8 xl:mt-12 w-fit mx-auto brandColor mb-4 brandBorder flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-2.5 lg:px-5 lg:py-3 text-sm sm:text-base md:text-lg text-nowrap font-semibold shadow-soft-xs transition-all duration-200 hover:brandBg hover:text-white disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={handleLoadMore}
                            disabled={isFetchingNextPage}
                        >
                            {isFetchingNextPage ? t("loading") : `${t("loadMore")} ${t("properties")}`}
                            {!isFetchingNextPage && <MdArrowDownward />}
                        </button>
                    )}
                </div>
            </div>
        </section>
    )
}

export default AllPropertiesSection