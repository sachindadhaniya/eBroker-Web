import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "../context/TranslationContext";
import { getCountbyCityApi, getPropertyListApi } from "@/api/apiRoutes";
import PropertyVerticalCard from "../cards/PropertyVerticalCard";
import PropertyHorizontalCard from "../cards/PropertyHorizontalCard";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import PropertySideFilter from "../pagescomponents/PropertySideFilter";
import VerticlePropertyCardSkeleton from "../skeletons/VerticlePropertyCardSkeleton";
import PropertySideFilterSkeleton from "../skeletons/PropertySideFilterSkeleton";
import NewBreadcrumbSkeleton from "../skeletons/NewBreadcrumbSkeleton";
import { Sheet, SheetContent } from "../ui/sheet";
import FilterTopBarSkeleton from "../skeletons/FilterTopBarSkeleton";
import FilterTopBar from "../reusable-components/FilterTopBar";
import { useSelector, useDispatch } from "react-redux";
import { setLockedFilter } from "@/redux/slices/propertyListSlice";
import { generateBase64FilterUrl, buildPropertyApiParams } from "@/utils/helperFunction";
import { buildPropertyListFilters } from "@/utils/propertyListFilters";
import NoDataFound from "../no-data-found/NoDataFound";
import CityCard from "../cards/CityCard";
import PropertyCityCard from "../cards/PropertyCityCard";
import StoriesRail from "../stories/StoriesRail";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useQuery } from "@tanstack/react-query";
import { propertyListQueryDef, countByCityQueryDef } from "@/lib/propertyListQueries";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useActiveCountryId } from "@/hooks/useActiveCountryId";

const lockedFilterForSlug = (slug) => {
  if (slug === "featured-properties") return "featured";
  if (slug === "most-viewed-properties") return "most_viewed";
  if (slug === "most-favourite-properties") return "most_liked";
  if (slug === "properties-nearby-city") return "location";
  if (slug === "curated-properties") return "curated";
  return null;
};

// Module-level (not component state) so it survives the unmount/remount Layout does while isLanguageLoaded is false during a country's language switch — a component-scoped ref would forget the country on every such remount.
let lastCountryIdForActiveLocationFilter;

const ViewAllPropertyListing = () => {
  const router = useRouter();
  const t = useTranslation();
  const dispatch = useDispatch();
  const { lang } = router?.query || {};

  const slug = router?.query?.slug;
  const isCityListing = slug === "properties-nearby-city";
  const isRtl = useSSRSafeIsRTL();

  const reduxLocked = useSelector((state) => state.propertyListFilters?.lockedFilter);
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
  // SSR-safe snapshot for the listing query's queryKey — see useActiveCountryId.
  const queryCountryId = useActiveCountryId();
  // Country change also flips this false until the new country's language finishes
  // loading (Layout unmounts the page meanwhile) — wait for it before clearing/refetching.
  const isLanguageLoaded = useSelector((state) => state.LanguageSettings?.isLanguageLoaded);
  const language = useActiveLocale();
  const locked = reduxLocked || lockedFilterForSlug(slug);

  useEffect(() => {
    return () => {
      dispatch(setLockedFilter(null));
    };
  }, [dispatch]);

  // Pure, SSR-matching filter resolution — same function pages/properties/[slug]'s
  // getServerSideProps uses, so the queryKey built here always matches the one
  // prefetched server-side (see propertyListQueryDef/countByCityQueryDef below).
  const initializeFiltersFromQuery = useCallback(() => {
    return buildPropertyListFilters({
      query: router?.query || {},
      lockedFilter: locked,
    });
  }, [router?.query, locked]);

  const limit = 12;

  const [filters, setFilters] = useState(initializeFiltersFromQuery);
  const [offset, setOffset] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [viewType, setViewType] = useState('grid');
  const [isCityTextOnly, setIsCityTextOnly] = useState(false);

  // Sync filters (and reset pagination) whenever the URL actually changes —
  // covers both the initial mount and client-side slug/filter navigation.
  useEffect(() => {
    if (router.isReady) {
      setFilters(initializeFiltersFromQuery());
      setOffset(0);
    }
  }, [router.isReady, initializeFiltersFromQuery]);

  useEffect(() => {
    // Wait for language to finish loading — racing router.replace against Header's own navigation corrupts the URL.
    if (!router.isReady || !filters || !isLanguageLoaded) return;

    const isFirstSighting = lastCountryIdForActiveLocationFilter === undefined;
    const countryChanged = !isFirstSighting && lastCountryIdForActiveLocationFilter !== activeCountryId;
    lastCountryIdForActiveLocationFilter = activeCountryId;

    if (!countryChanged) return;

    // Full reset on country change — slug-defining flag stays, everything else clears.
    const clearedFilters = {
      property_type: "",
      category_id: "",
      category_slug_id: "",
      city: "",
      state: "",
      country: "",
      min_price: "",
      max_price: "",
      posted_since: "",
      keywords: "",
      amenities: [],
      nearby_places: [],
      is_premium: false,
      latitude: undefined,
      longitude: undefined,
      radius: undefined,
      most_viewed: locked === "most_viewed" ? "1" : "",
      most_liked: locked === "most_liked" ? "1" : "",
      promoted: locked === "featured" ? "1" : "",
      admin_curated: locked === "curated" ? "1" : "",
    };

    dispatch(setLockedFilter(null));
    setFilters(clearedFilters);

    setOffset(0);

    try {
      // Spread current query so we never clobber the `lang` Header's own navigation already settled on.
      const query = { ...router.query };
      delete query.filters;
      const base64Filters = generateBase64FilterUrl(clearedFilters, {
        isCityPage: false,
        citySlug: '',
        sortBy: clearedFilters.sortBy || 'newest',
        isCategoryPage: false,
        categorySlug: ''
      });
      if (base64Filters) query.filters = base64Filters;

      router.replace(
        { pathname: `/properties/${slug}`, query },
        `/properties/${slug}?${new URLSearchParams(query).toString()}`,
        { shallow: true }
      );
    } catch (error) {
      console.error("Error clearing location filter after country change:", error);
    }
  }, [activeCountryId, router.isReady, isLanguageLoaded, locked, filters.city, filters.state, filters.country, filters.latitude, filters.longitude]);

  // Page 1 is owned by react-query — SSR-prefetched by pages/properties/[slug]'s
  // getServerSideProps, so the first paint already has full listing HTML.
  // Only one of these two is ever enabled for a given slug.
  const pageOneApiParams = buildPropertyApiParams(filters, {
    sortBy: filters.sortBy || "newest",
    limit,
    offset: 0,
  });
  const cityPageOneParams = { limit: String(limit), offset: "0" };

  const propertyListQuery = useQuery({
    ...propertyListQueryDef(pageOneApiParams, queryCountryId, language),
    enabled: !isCityListing && router.isReady,
  });
  const cityListQuery = useQuery({
    ...countByCityQueryDef(cityPageOneParams, queryCountryId, language),
    enabled: isCityListing && router.isReady,
  });

  const activeQuery = isCityListing ? cityListQuery : propertyListQuery;

  const [propertyData, setPropertyData] = useState(() => activeQuery.data?.data || []);
  const [totalItems, setTotalItems] = useState(() => activeQuery.data?.total || 0);
  const [hasMoreData, setHasMoreData] = useState(
    () => (activeQuery.data?.total || 0) > (activeQuery.data?.data?.length || 0)
  );

  // Resyncs local state whenever the active query's data changes — a genuine
  // filter/slug change (new queryKey) or a client-side refetch.
  useEffect(() => {
    if (!activeQuery.data || activeQuery.data?.error) return;
    setPropertyData(activeQuery.data?.data || []);
    setTotalItems(activeQuery.data?.total || 0);
    setOffset(0);
    setHasMoreData((activeQuery.data?.total || 0) > (activeQuery.data?.data?.length || 0));
    if (isCityListing) {
      setIsCityTextOnly(activeQuery.data?.with_image === false);
    }
  }, [activeQuery.data, isCityListing]);

  // Fetches subsequent pages only — page 1 is owned by the queries above
  // (react-query, SSR-prefetchable). This stays a plain imperative fetch
  // appended to local state, matching the pre-existing "load more" behavior.
  const loadMoreData = useCallback(async () => {
    try {
      setLoadingMore(true);
      const currentOffset = offset + limit;

      if (isCityListing) {
        const params = { limit: String(limit), offset: String(currentOffset) };
        const res = await getCountbyCityApi(params);
        if (!res?.error) {
          setPropertyData((prev) => [...prev, ...(res?.data || [])]);
          setOffset(currentOffset);
          setTotalItems(res?.total || 0);
          setHasMoreData((res?.total || 0) > currentOffset + (res?.data?.length || 0));
        }
      } else {
        const apiParams = buildPropertyApiParams(filters, {
          sortBy: filters.sortBy || "newest",
          limit,
          offset: currentOffset,
        });
        const res = await getPropertyListApi(apiParams);
        if (!res?.error) {
          setPropertyData((prev) => [...prev, ...(res?.data || [])]);
          setOffset(currentOffset);
          setTotalItems(res?.total || 0);
          setHasMoreData((res?.total || 0) > currentOffset + (res?.data?.length || 0));
        }
      }
    } catch (err) {
      console.error("Error fetching more property data:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [filters, offset, limit, isCityListing]);

  const handleLoadMore = () => {
    if (loadingMore || !hasMoreData) return;
    loadMoreData();
  };


  const featureSectionLists = [
    {
      name: "featuredProperties",
      data: propertyData,
      title: t("featuredProperties"),
    },
    {
      name: "mostViewedProperties",
      data: propertyData,
      title: t("mostViewedProperties"),
    },
    {
      name: "mostFavouriteProperties",
      data: propertyData,
      title: t("mostFavouriteProperties"),
    },
    {
      name: "propertiesNearbyCity",
      data: propertyData,
      title: t("propertiesByCities"),
    },
    {
      name: "curatedProperties",
      data: propertyData,
      title: t("curatedProperties"),
    },
  ];

  const handleFilterApply = (newFilters) => {
    // PropertySideFilter's returned filters don't carry the slug-locked flags
    // (most_viewed/most_liked aren't part of its own state), so they're
    // re-applied here to keep the lock in effect after a filter change.
    const slugSpecificParams = {
      most_viewed: locked === "most_viewed" ? "1" : "",
      most_liked: locked === "most_liked" ? "1" : "",
      promoted: locked === "featured" ? "1" : newFilters?.promoted === true ? "1" : "",
      admin_curated: locked === "curated" ? "1" : "",
    };

    const mergedFilters = {
      ...newFilters,
      ...slugSpecificParams,
    };
    // Not calling setFilters here: it used to fire propertyListQuery's
    // refetch immediately with these values, then a second time once
    // router.push (below) landed and the URL-driven effect re-derived
    // filters from the new query string — two real requests for one
    // filter change. filters state is left to that effect.
    setOffset(0);

    const options = {
      isCityPage: false,
      citySlug: '',
      sortBy: mergedFilters.sortBy || 'newest',
      isCategoryPage: false,
      categorySlug: ''
    };

    const base64Filters = generateBase64FilterUrl(mergedFilters, options);

    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    try {
      const query = { lang: lang };

      if (base64Filters) {
        query.filters = base64Filters;
      }

      router?.push(
        {
          pathname: `/properties/${slug}`,
          query: query,
        },
        `/properties/${slug}?${new URLSearchParams(query).toString()}`
      );
    } catch (error) {
      console.error("Error updating URL with base64 filters:", error);
    }
  };

  const handleClearFilter = () => {
    const slugSpecificParams = {
      most_viewed: locked === "most_viewed" ? "1" : "",
      most_liked: locked === "most_liked" ? "1" : "",
      promoted: locked === "featured" ? "1" : "",
      admin_curated: locked === "curated" ? "1" : "",
    };

    const clearedFilters = {
      keywords: "",
      property_type: "All",
      category_id: "",
      category_slug_id: "",
      city: locked === "location" ? (filters.city || "") : "",
      state: locked === "location" ? (filters.state || "") : "",
      country: locked === "location" ? (filters.country || "") : "",
      min_price: "",
      max_price: "",
      posted_since: "",
      sortBy: "newest",
      amenities: [],
      ...slugSpecificParams
    };

    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }
    // filters state is left to the URL-driven effect, same reasoning as
    // handleFilterApply above.
    setOffset(0);

    const query = { lang: lang };
    const base64Filters = generateBase64FilterUrl(clearedFilters, {
      isCityPage: false,
      citySlug: '',
      sortBy: clearedFilters.sortBy || 'newest',
      isCategoryPage: false,
      categorySlug: ''
    });
    if (base64Filters) {
      query.filters = base64Filters;
    }

    router?.push(
      {
        pathname: `/properties/${slug}`,
        query: query
      },
      `/properties/${slug}?${new URLSearchParams(query).toString()}`
    );
  };

  const initialLoading = activeQuery.isLoading;
  const isLoading = initialLoading || loadingMore;

  return (
    <main className="">
      {/* Conditional Breadcrumb - show skeleton during initial loading */}
      {initialLoading ? (
        <NewBreadcrumbSkeleton />
      ) : (
        <NewBreadcrumb title={slug === "properties-nearby-city" ? t("propertiesByCities") : t(slug)} items={[{ label: slug === "properties-nearby-city" ? t("propertiesByCities") : t(slug), href: `/${slug}` }]} />
      )}

      <div className="container mx-auto py-10 md:py-[60px] px-4 md:px-2">
        {/* Conditional layout based on slug */}
        {slug === "properties-nearby-city" ? (
          <>
            {/* Normal grid layout for properties-nearby-city (no side filter) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {/* Loading skeletons for initial load */}
              {isLoading && propertyData.length === 0 && (
                <>
                  {[...Array(12)].map((_, index) => (
                    <VerticlePropertyCardSkeleton key={`skeleton-${index}`} />
                  ))}
                </>
              )}

              {!isLoading && propertyData.length === 0 && (
                <div className="col-span-12 flex items-center justify-center">
                  <NoDataFound
                    title={t("noDataFound")}
                  />
                </div>
              )}

              {/* Actual data */}
              {!isLoading || propertyData.length > 0 ? (
                featureSectionLists?.map((section, index) => {
                  if (section.name === "propertiesNearbyCity") {
                    if (isCityTextOnly) {
                      return section?.data?.map((data, index) => (
                        <CityCard property={data} key={data?.City} isDetailsPage={true} />
                      ));
                    }

                    return section?.data?.map((data, index) => (
                      <PropertyCityCard property={data} key={data?.City} />
                    ));
                  }
                })
              ) : null}



              {/* Load more skeletons */}
              {isLoading && propertyData.length > 0 && (
                <>
                  {[...Array(4)].map((_, index) => (
                    <VerticlePropertyCardSkeleton key={`load-more-skeleton-${index}`} />
                  ))}
                </>
              )}
            </div>

            {isLoading === false && hasMoreData ? (
              <div className="mt-6 flex w-full items-center justify-center text-center">
                <button
                  className="my-5 rounded-xl border border-border bg-card text-foreground px-6 py-3 text-sm font-semibold shadow-soft-xs transition-all duration-200 hover:border-transparent hover:primaryBg hover:text-white hover:shadow-soft-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={handleLoadMore}
                >
                  {t("loadMore")}
                </button>
              </div>
            ) : null}
          </>

        ) : (
          // Layout with side filter for other slugs
          <>
            <StoriesRail />

            <div className="grid grid-cols-12 gap-4">

            <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
              <SheetContent
                side={isRtl ? "left" : "right"}
                className="flex h-full w-full flex-col place-content-center !p-0 [&>button]:hidden"
              >
                <div className="overflow-y-auto no-scrollbar h-full p-2">
                  <PropertySideFilter
                    showBorder={false}
                    onFilterApply={handleFilterApply}
                    handleClearFilter={handleClearFilter}
                    setIsFilterSheetOpen={setIsFilterSheetOpen}
                    isMobileSheet={true}
                    currentFilters={filters}
                    hideFilter={true}
                    hideFilterType={slug}
                    locked={locked}
                  />
                </div>
              </SheetContent>
            </Sheet>
            <div className="col-span-12 xl:col-span-3 sticky xl:top-[5vh] xl:self-start">


              {/* Conditional PropertySideFilter - show skeleton during initial loading */}
              <div className="hidden xl:block">
                {initialLoading ? (
                  <PropertySideFilterSkeleton />
                ) : (
                  <PropertySideFilter
                    onFilterApply={handleFilterApply}
                    handleClearFilter={handleClearFilter}
                    currentFilters={filters}
                    hideFilter={true}
                    hideFilterType={slug}
                    locked={locked}
                  />
                )}
              </div>
            </div>
            <div className="col-span-12 h-fit xl:col-span-9">
              {/* Property Top Filter Bar */}
              {initialLoading ? (
                <FilterTopBarSkeleton />
              ) : (
                <FilterTopBar
                  itemCount={propertyData.length}
                  totalItems={totalItems}
                  viewType={viewType}
                  setViewType={setViewType}
                  sortBy={filters.sortBy || "newest"}
                  setSortBy={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}
                  onOpenFilters={() => setIsFilterSheetOpen(true)}
                  showFilterButton={true}
                  showSortBy={false}
                />
              )}

              {/* Property Cards Grid/List */}
              <div className={`${viewType === 'grid' ? 'grid grid-cols-1 place-items-center gap-4 sm:grid-cols-2 md:grid-cols-3' : 'grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-1 place-items-center'}`}>
                {/* Loading skeletons for initial load */}
                {isLoading && propertyData.length === 0 && (
                  <>
                    {[...Array(12)].map((_, index) => (
                      <VerticlePropertyCardSkeleton key={`skeleton-${index}`} />
                    ))}
                  </>
                )}

                {/* No Data Found */}
                {!isLoading && propertyData.length === 0 && (
                  <div className="col-span-12 flex items-center justify-center">
                    <NoDataFound
                      title={t("noDataFound")}
                    />
                  </div>
                )}

                {/* Actual data */}
                {!isLoading || propertyData.length > 0 ? (
                  featureSectionLists?.map((section, index) => {
                    if (
                      section.name == "featuredProperties" &&
                      slug == "featured-properties"
                    ) {
                      return section?.data?.map((data) => (
                        viewType === 'list' ? (
                          <div key={data?.id} className='w-full'>
                            {/* Show vertical cards on small screens, horizontal on larger screens */}
                            <div className="block lg:hidden">
                              <PropertyVerticalCard property={data} />
                            </div>
                            <div className="hidden lg:block">
                              <PropertyHorizontalCard property={data} />
                            </div>
                          </div>
                        ) : (
                          <PropertyVerticalCard property={data} key={data?.id} />
                        )
                      ));
                    } else if (
                      section.name == "mostViewedProperties" &&
                      slug == "most-viewed-properties"
                    ) {
                      return section?.data?.map((data) => (
                        viewType === 'list' ? (
                          <div key={data?.id} className='w-full'>
                            {/* Show vertical cards on small screens, horizontal on larger screens */}
                            <div className="block lg:hidden">
                              <PropertyVerticalCard property={data} />
                            </div>
                            <div className="hidden lg:block">
                              <PropertyHorizontalCard property={data} />
                            </div>
                          </div>
                        ) : (
                          <PropertyVerticalCard property={data} key={data?.id} />
                        )
                      ));
                    } else if (
                      section.name === "mostFavouriteProperties" &&
                      slug === "most-favourite-properties"
                    ) {
                      return section?.data?.map((data) => (
                        viewType === 'list' ? (
                          <div key={data?.id} className='w-full'>
                            {/* Show vertical cards on small screens, horizontal on larger screens */}
                            <div className="block lg:hidden">
                              <PropertyVerticalCard property={data} />
                            </div>
                            <div className="hidden lg:block">
                              <PropertyHorizontalCard property={data} />
                            </div>
                          </div>
                        ) : (
                          <PropertyVerticalCard property={data} key={data?.id} />
                        )
                      ));
                    } else if (
                      section.name === "curatedProperties" &&
                      slug === "curated-properties"
                    ) {
                      return section?.data?.map((data) => (
                        viewType === 'list' ? (
                          <div key={data?.id} className='w-full'>
                            {/* Show vertical cards on small screens, horizontal on larger screens */}
                            <div className="block lg:hidden">
                              <PropertyVerticalCard property={data} />
                            </div>
                            <div className="hidden lg:block">
                              <PropertyHorizontalCard property={data} />
                            </div>
                          </div>
                        ) : (
                          <PropertyVerticalCard property={data} key={data?.id} />
                        )
                      ));
                    }
                  })
                ) : null}

                {/* Load more skeletons */}
                {isLoading && propertyData.length > 0 && (
                  <>
                    {[...Array(3)].map((_, index) => (
                      <VerticlePropertyCardSkeleton key={`load-more-skeleton-${index}`} />
                    ))}
                  </>
                )}
              </div>
              {/* Remove the old loading spinner and replace load more with skeleton-aware version */}
              {isLoading === false && hasMoreData ? (
                <div className="mt-6 flex w-full items-center justify-center text-center">
                  <button
                    className="my-5 rounded-xl border border-border bg-card text-foreground px-6 py-3 text-sm font-semibold shadow-soft-xs transition-all duration-200 hover:border-transparent hover:primaryBg hover:text-white hover:shadow-soft-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={handleLoadMore}
                  >
                    {t("loadMore")}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
          </>
        )}

      </div>
    </main>
  );
};

export default ViewAllPropertyListing;
