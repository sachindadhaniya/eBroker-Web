"use client";
import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from '../context/TranslationContext';
import { getAllProjectsApi } from '@/api/apiRoutes';
import NoDataFound from '../no-data-found/NoDataFound';
import NewBreadcrumb from '../breadcrumb/NewBreadCrumb';
import ProjectCardWithSwiper from '../cards/ProjectCardWithSwiper';
import ProjectCardSkeleton from '../skeletons/ProjectCardSkeleton';
import { useSelector, useDispatch } from 'react-redux';
import { setLockedFilter } from '@/redux/slices/propertyListSlice';
import { clearLocationAction } from '@/redux/slices/locationSlice';
import { useRouter } from 'next/router';
import { decodeBase64FilterUrl, buildProjectFilters, getPostedSinceString } from '@/utils/helperFunction';
import ProjectSideFilter from '../pagescomponents/ProjectSideFilter';
import PropertySideFilterSkeleton from '../skeletons/PropertySideFilterSkeleton';
import { Sheet, SheetContent } from '../ui/sheet';
import FilterTopBarSkeleton from '../skeletons/FilterTopBarSkeleton';
import FilterTopBar from '../reusable-components/FilterTopBar';
import StoriesRail from '../stories/StoriesRail';
<<<<<<< HEAD
import { useActiveCountryId } from '@/hooks/useActiveCountryId';
=======
import { useQuery } from '@tanstack/react-query';
import { projectListingQueryDef } from '@/lib/projectListingQueries';
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useActiveCountryId } from "@/hooks/useActiveCountryId";

// Module-level so it survives the Layout unmount/remount during a country's language switch.
let lastCountryIdForActiveLocationFilter;
>>>>>>> stage/pre-merge-working-tree

const ProjectListing = () => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL();

    const router = useRouter();
    const dispatch = useDispatch();
    const query = router?.query || {};
    const lang = query?.lang || 'en';
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [offset, setOffset] = useState(0);
    const limit = 9;
    const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
    const userData = useSelector((state) => state.User?.data);
    const locationData = useSelector((state) => state.location);
    const lockedFilter = useSelector((state) => state.propertyListFilters?.lockedFilter);
<<<<<<< HEAD
    const activeCountryId = useActiveCountryId();

=======
    // Country switch re-scopes every listing API call via the X-Country-Id header.
    const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
    // SSR-safe snapshot for the listing query's queryKey — see useActiveCountryId.
    const queryCountryId = useActiveCountryId();
    // Flips false during a country's language switch — wait for it before clearing/refetching.
    const isLanguageLoaded = useSelector((state) => state.LanguageSettings?.isLanguageLoaded);
    const language = useActiveLocale();
>>>>>>> stage/pre-merge-working-tree
    useEffect(() => {
        return () => {
            dispatch(setLockedFilter(null));
        };
    }, [dispatch]);

    // Decode filters from base64 encoded URL param
    const getDecodedFilters = useCallback(() => {
        if (query.filters) {
            try {
                return decodeBase64FilterUrl(decodeURIComponent(query.filters));
            } catch (error) {
                console.error("Error decoding project filters:", error);
            }
        }
        return {};
    }, [query.filters]);

    const decodedFilters = getDecodedFilters();
    const latitude = decodedFilters?.location?.latitude || (lockedFilter === "location" ? locationData?.latitude : "") || "";
    const longitude = decodedFilters?.location?.longitude || (lockedFilter === "location" ? locationData?.longitude : "") || "";
    const radius = decodedFilters?.location?.radius || (lockedFilter === "location" ? locationData?.radius : "") || "";

    // Build filter state from URL
    const [filters, setFilters] = useState({
        keywords: "",
        category_id: "",
        city: "",
        state: "",
        country: "",
        posted_since: "",
        promoted: "",
        is_premium: "",
        most_viewed: "",
        most_liked: "",
        project_type: "",
    });

    // Initialize filters from URL
    useEffect(() => {
        if (router.isReady) {
            const decoded = getDecodedFilters();
            const locked = lockedFilter;

            // On back/forward navigation the unmount cleanup clears lockedFilter, but the URL still carries the location — re-derive the lock so city/state/country and the lock indicator are restored correctly.
            const hasUrlLocation = !!(decoded?.location?.latitude && decoded?.location?.longitude);
            if (hasUrlLocation && !locked) {
                dispatch(setLockedFilter("location"));
                return; // re-runs once lockedFilter updates to "location"
            }

            setFilters({
                keywords: decoded?.search || "",
                category_id: decoded?.category_id || "",
                city: decoded?.location?.city || (locked === "location" && locationData?.city ? locationData.city : ""),
                state: decoded?.location?.state || (locked === "location" && locationData?.state ? locationData.state : ""),
                country: decoded?.location?.country || (locked === "location" && locationData?.country ? locationData.country : ""),
                posted_since: getPostedSinceString(decoded?.posted_since),
                promoted: decoded?.flags?.promoted ? "1" : (locked === "featured" ? "1" : ""),
                is_premium: decoded?.flags?.get_all_premium_properties ? "1" : (locked === "premium" ? "1" : ""),
                most_viewed: decoded?.flags?.most_views ? "1" : (locked === "most_viewed" ? "1" : ""),
                most_liked: decoded?.flags?.most_liked ? "1" : (locked === "most_liked" ? "1" : ""),
                project_type: decoded?.project_type !== undefined ? decoded.project_type : "",
            });
        }
    }, [router.isReady, query.filters, lockedFilter, locationData]);

    const projectListQuery = useQuery(projectListingQueryDef(filters, { latitude, longitude, radius, limit, offset: 0 }, queryCountryId, language));

    // Seeded directly from projectListQuery.data via a lazy initializer (runs on first render), not only via an effect — effects never run during SSR, so gating on one meant SSR HTML always showed the empty state regardless of the SSR prefetch (same fix as PropertyList.jsx/Search.jsx/AllListings.jsx).
    const [projects, setProjects] = useState(() => projectListQuery.data?.data || []);
    const [totalItems, setTotalItems] = useState(() => projectListQuery.data?.total || 0);
    const [hasMore, setHasMore] = useState(() => {
        const data = projectListQuery.data;
        if (!data) return true;
        return (data.data?.length || 0) < (data.total || 0);
    });

    // Resyncs local state whenever the query's data changes post-mount — a genuine filter/location change (new queryKey) or a client-side refetch.
    useEffect(() => {
        const data = projectListQuery.data;
        if (!data) return;
        if (data.data) {
            setProjects(data.data);
            setTotalItems(data.total || 0);
            setHasMore(data.data.length < (data.total || 0));
        } else {
            setProjects([]);
            setHasMore(false);
        }
        setOffset(0);
    }, [projectListQuery.data]);

    useEffect(() => {
        // Wait for language to finish loading — racing router.replace against Header's own navigation corrupts the URL.
        if (!router.isReady || !isLanguageLoaded) return;

        const isFirstSighting = lastCountryIdForActiveLocationFilter === undefined;
        const countryChanged = !isFirstSighting && lastCountryIdForActiveLocationFilter !== activeCountryId;
        lastCountryIdForActiveLocationFilter = activeCountryId;

        if (!countryChanged) return;

        // Full reset on country change — everything clears.
        const clearedFilters = {
            keywords: "",
            category_id: "",
            city: "",
            state: "",
            country: "",
            posted_since: "",
            promoted: "",
            is_premium: "",
            most_viewed: "",
            most_liked: "",
            project_type: "",
        };

        dispatch(clearLocationAction());
        dispatch(setLockedFilter(null));
        setFilters(clearedFilters);
        setOffset(0);

        try {
            const queryObj = { lang: lang };
            router.replace(
                { pathname: `/projects`, query: queryObj },
                `/projects?${new URLSearchParams(queryObj).toString()}`,
                { shallow: true }
            );
        } catch (error) {
            console.error("Error clearing filters after country change:", error);
        }
    }, [activeCountryId, router.isReady, isLanguageLoaded]);

    // Fetches subsequent pages only — page 1 is owned by projectListQuery above (react-query, SSR-prefetchable); this stays a plain imperative fetch appended to local state.
    const handleLoadMore = async () => {
        const newOffset = offset + limit;
        setLoadingMore(true);
        try {
            const { encodedFilters } = buildProjectFilters(filters, {
                latitude,
                longitude,
                radius
            });

            const apiParams = {
                limit: limit.toString(),
                offset: newOffset.toString(),
            };

            if (encodedFilters) {
                apiParams.filters = encodedFilters;
            }

            const response = await getAllProjectsApi(apiParams);
            if (response && response.data) {
                setProjects(prevProjects => [...prevProjects, ...response.data]);
                setOffset(newOffset);
                setTotalItems(response.total || 0);
                setHasMore(response.data.length + newOffset < response.total);
            } else {
                setHasMore(false);
            }
        } catch (error) {
            setError(error);
            console.error(error);
        } finally {
            setLoadingMore(false);
        }
    };

<<<<<<< HEAD
    const handleLoadMore = () => {
        const newOffset = offset + limit;
        setOffset(newOffset);
        fetchProjects(newOffset);
    };


    useEffect(() => {
        setOffset(0);
        fetchProjects(0);
    }, [language, latitude, longitude, radius, filters, userData?.id, activeCountryId]);

    // Handle filter apply from side filter
=======
    // Handle filter apply from side filter — only updates the URL; the URL-derived sync effect above (re)computes `filters` once navigation completes, since setting `filters` here too used to fire the fetch effect twice per apply.
>>>>>>> stage/pre-merge-working-tree
    const handleFilterApply = (newFilters) => {
        setProjects([]);
        setOffset(0);
        setHasMore(false);
        setTotalItems(0);

        const mergedFilters = {
            ...newFilters,
            latitude,
            longitude,
            radius,
        };
        // Not calling setFilters here: it used to fire projectListQuery's refetch immediately with these values, then again once router.push (below) landed and the URL-driven effect re-derived filters — two real requests for one filter change. filters state is left to that effect.

        if (isFilterSheetOpen) {
            setIsFilterSheetOpen(false);
        }

        // Update URL with base64 encoded filters
        const { encodedUrlFilters } = buildProjectFilters(mergedFilters, {
            latitude,
            longitude,
            radius
        });

        try {
            const queryObj = { lang: lang };
            if (encodedUrlFilters) queryObj.filters = encodedUrlFilters;

            router?.push(
                {
                    pathname: `/projects`,
                    query: queryObj,
                },
                `/projects?${new URLSearchParams(queryObj).toString()}`
            );
        } catch (error) {
            console.error("Error updating URL with filters:", error);
        }
    };

    // Handle clear filter — same "URL only" rule as handleFilterApply above.
    const handleClearFilter = () => {
        const locked = lockedFilter;
        setProjects([]);
        setOffset(0);
        setHasMore(false);
        setTotalItems(0);

        const clearedFilters = {
            keywords: "",
            category_id: "",
            city: locked === "location" ? (filters.city || "") : "",
            state: locked === "location" ? (filters.state || "") : "",
            country: locked === "location" ? (filters.country || "") : "",
            posted_since: "",
            promoted: locked === "featured" ? filters.promoted : "",
            is_premium: locked === "premium" ? filters.is_premium : "",
            most_viewed: locked === "most_viewed" ? filters.most_viewed : "",
            most_liked: locked === "most_liked" ? filters.most_liked : "",
            project_type: "",
        };

        if (isFilterSheetOpen) {
            setIsFilterSheetOpen(false);
        }
        // filters state is left to the URL-driven effect, same reasoning as handleFilterApply above.

        const { encodedUrlFilters } = buildProjectFilters(clearedFilters, {
            latitude: locked === "location" ? filters.latitude : "",
            longitude: locked === "location" ? filters.longitude : "",
            radius: locked === "location" ? filters.radius : ""
        });

        const queryObj = { lang: lang };
        if (encodedUrlFilters) queryObj.filters = encodedUrlFilters;

        router?.push(
            {
                pathname: `/projects`,
                query: queryObj,
            },
            `/projects?${new URLSearchParams(queryObj).toString()}`
        );
    };

    return (
        <div>
            <NewBreadcrumb title={t("allProjects")} items={[{ href: "/projects", label: t("allProjects") }]} />
            <div className='container mx-auto py-10 px-4 md:px-2'>
                <StoriesRail />
                <div className="grid grid-cols-12 gap-4">
                    {/* Mobile Filter Sheet */}
                    <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
                        <SheetContent
                            side={isRtl ? "left" : "right"}
                            className="flex h-full w-full flex-col place-content-center !p-0 [&>button]:hidden"
                        >
                            <div className="overflow-y-auto no-scrollbar h-full p-2">
                                <ProjectSideFilter
                                    showBorder={false}
                                    onFilterApply={handleFilterApply}
                                    handleClearFilter={handleClearFilter}
                                    setIsFilterSheetOpen={setIsFilterSheetOpen}
                                    isMobileSheet={true}
                                    currentFilters={filters}
                                    locked={lockedFilter}
                                />
                            </div>
                        </SheetContent>
                    </Sheet>

                    {/* Desktop Side Filter */}
                    <div className="col-span-12 xl:col-span-3 sticky xl:top-[5vh] xl:self-start">
                        <div className="hidden xl:block">
                            {projectListQuery.isLoading ? (
                                <PropertySideFilterSkeleton />
                            ) : (
                                <ProjectSideFilter
                                    onFilterApply={handleFilterApply}
                                    handleClearFilter={handleClearFilter}
                                    currentFilters={filters}
                                    locked={lockedFilter}
                                />
                            )}
                        </div>
                    </div>

                    {/* Project Listing */}
                    <div className="col-span-12 h-fit xl:col-span-9">
                        {/* Filter Top Bar */}
                        {projectListQuery.isLoading ? (
                            <FilterTopBarSkeleton />
                        ) : (
                            <FilterTopBar
                                itemCount={projects.length}
                                totalItems={totalItems}
                                onOpenFilters={() => setIsFilterSheetOpen(true)}
                                showFilterButton={true}
                                showItemCount={true}
                                showSortBy={false}
                                showViewToggle={false}
                            />
                        )}

                        {/* Project Cards Grid */}
                        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                            {/* Loading skeletons */}
                            {projectListQuery.isLoading && projects.length === 0 && (
                                [...Array(limit)].map((_, index) => (
                                    <ProjectCardSkeleton key={index} />
                                ))
                            )}

                            {/* No Data */}
                            {!projectListQuery.isLoading && projects.length === 0 && (
                                <div className="col-span-full flex items-center justify-center">
                                    <NoDataFound />
                                </div>
                            )}

                            {/* Project Cards */}
                            {projects.map((project) => (
                                <ProjectCardWithSwiper key={project.id} data={project} />
                            ))}

                            {/* Load more skeletons */}
                            {loadingMore && projects.length > 0 && (
                                [...Array(3)].map((_, index) => (
                                    <ProjectCardSkeleton key={`load-more-${index}`} />
                                ))
                            )}
                        </div>

                        {!projectListQuery.isLoading && !loadingMore && hasMore && (
                            <div className="mt-5 flex w-full items-center justify-center text-center">
                                <button
                                    className="brandColor hover:primaryBg brandBorder my-5 rounded-lg border hover:border-transparent hover:text-white px-4 py-2"
                                    onClick={handleLoadMore}
                                >
                                    {t("loadMore")}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectListing;