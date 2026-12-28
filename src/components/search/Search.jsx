import { useCallback, useEffect, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import FilterTopBar from "../reusable-components/FilterTopBar";
import PropertySideFilter from "../pagescomponents/PropertySideFilter";
import { getPropertyListApi } from "@/api/apiRoutes";
import { propertyListQueryDef, propertyListAdBannersQueryDef } from "@/lib/propertyListQueries";
import { useRouter } from "next/router";
import PropertyVerticalCard from "../cards/PropertyVerticalCard";
import PropertyHorizontalCard from "../cards/PropertyHorizontalCard";
import VerticlePropertyCardSkeleton from "../skeletons/VerticlePropertyCardSkeleton";
import PropertyHorizontalCardSkeleton from "../skeletons/PropertyHorizontalCardSkeleton";
import { useTranslation } from "../context/TranslationContext";
// Import Shadcn UI components
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import NoDataFound from "../no-data-found/NoDataFound";
import { generateBase64FilterUrl, buildPropertyApiParams, resolveLocalizedUrl } from "@/utils/helperFunction";
import { buildPropertyListFilters } from "@/utils/propertyListFilters";
import { useQuery } from "@tanstack/react-query";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import StoriesRail from "../stories/StoriesRail";
import dynamic from "next/dynamic";
import { trackEvent } from "@/utils/analytics";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useActiveCountryId } from "@/hooks/useActiveCountryId";

const UnifiedSearchFilterBar = dynamic(() => import("./UnifiedSearchFilterBar"), { ssr: false });

const Search = () => {
  const router = useRouter();
  const t = useTranslation();
  const lang = router?.query?.lang;
  const isRtl = useSSRSafeIsRTL();
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
  // SSR-safe snapshot for the listing query's queryKey — see useActiveCountryId.
  const queryCountryId = useActiveCountryId();
  const language = useActiveLocale();

  const [viewType, setViewType] = useState("list");
  const [sortBy, setSortBy] = useState("newest");
  const [loadingMore, setLoadingMore] = useState(false);
  const limit = 12;
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);

  // 1. DERIVE FILTERS FROM URL: The URL is the single source of truth.
  // Shared with PropertyList.jsx/the SSR prefetch in pages/search/index.jsx so
  // the query key computed here always matches what was prefetched server-side.
  const filterParams = useMemo(() => {
    return buildPropertyListFilters({
      query: router?.query || {},
      isCityPage: false,
      isCategoryPage: false,
      lockedFilter: null,
      locationData: {},
    });
  }, [router?.query]);

  const pageOneApiParams = buildPropertyApiParams(filterParams, {
    sortBy,
    limit,
    offset: 0,
  });

  const propertyListQuery = useQuery(propertyListQueryDef(pageOneApiParams, queryCountryId, language));

  // Seeded directly from propertyListQuery.data (lazy initializer, runs on the
  // very first render) rather than only via an effect — effects never run
  // during SSR, so gating these behind one meant the SSR-rendered HTML always
  // showed the empty/initial state regardless of what the SSR prefetch put in
  // the query cache (same fix already applied to PropertyList.jsx).
  const [properties, setProperties] = useState(() => propertyListQuery.data?.data || []);
  const handlePropertyLike = (id, liked) => {
    setProperties(previous => previous.map(item => item.id === id ? { ...item, is_favourite: liked } : item));
  };
  const [totalItems, setTotalItems] = useState(() => propertyListQuery.data?.total || 0);
  const [offset, setOffset] = useState(() => propertyListQuery.data?.data?.length || 0);
  const [hasMore, setHasMore] = useState(
    () => (propertyListQuery.data?.total || 0) > (propertyListQuery.data?.data?.length || 0)
  );

  // Resyncs local state whenever the query's data changes post-mount — a
  // genuine filter/sort change (new queryKey) or a client-side refetch.
  useEffect(() => {
    if (!propertyListQuery.data || propertyListQuery.data?.error) return;
    const newOffset = propertyListQuery.data?.data?.length || 0;
    setProperties(propertyListQuery.data?.data || []);
    setTotalItems(propertyListQuery.data?.total || 0);
    setOffset(newOffset);
    setHasMore(propertyListQuery.data?.total > newOffset);

    trackEvent('search', {
      search_term: filterParams?.keywords || undefined,
      property_type: filterParams?.property_type || undefined,
      city: filterParams?.city || undefined,
      results_count: propertyListQuery.data?.total,
    });
  }, [propertyListQuery.data]);

  // 3. LOAD MORE FUNCTIONALITY — fetches subsequent pages only; page 1 is
  // owned by propertyListQuery above (react-query, SSR-prefetchable). This
  // stays a plain imperative fetch appended to local state.
  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);

    const apiParams = buildPropertyApiParams(filterParams, {
      sortBy,
      limit,
      offset,
    });

    getPropertyListApi(apiParams)
      .then(res => {
        if (!res?.error) {
          setProperties(prev => [...prev, ...res.data]);
          const newOffset = offset + res.data.length;
          setOffset(newOffset);
          setHasMore(res.total > newOffset);
        }
      })
      .catch(error => console.error("Error loading more data:", error))
      .finally(() => setLoadingMore(false));

  }, [loadingMore, hasMore, filterParams, offset, limit, sortBy]);

  // 4. FILTER HANDLERS: These functions now only update the URL.
  const handleFilterApply = useCallback((newFilters) => {
    // Close filter sheet if open
    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    // Use generateBase64FilterUrl from helperFunction.js
    const options = {
      isCityPage: false,
      citySlug: '',
      sortBy: sortBy,
      isCategoryPage: false,
      categorySlug: ''
    };

    const base64Filters = generateBase64FilterUrl(newFilters, options);

    try {
      if (base64Filters) {
        // Navigate to search page with base64 encoded filters
        const encodedFilters = encodeURIComponent(base64Filters);
        router?.push(
          {
            pathname: `/search/`,
            query: { filters: encodedFilters, lang: lang }
          },
          `/search/?filters=${encodedFilters}&lang=${lang}`
        );
      } else {
        // No active filters — navigate to clean URL without ?filters=
        router?.push(
          {
            pathname: `/search/`,
            query: { lang: lang }
          },
          `/search/?lang=${lang}`
        );
      }
    } catch (error) {
      console.error("Error applying filters:", error);
    }
  }, [router, lang, isFilterSheetOpen, sortBy]);

  const handleClearFilter = useCallback(() => {
    // Close filter sheet if open
    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    try {
      router.push(
        {
          pathname: `/search/`,
          query: { lang: lang }
        },
        `/search/?lang=${lang}`,
        { shallow: true }
      );
    } catch (error) {
      console.error("Error clearing filters:", error);
    }
  }, [router, lang, isFilterSheetOpen]);

  const adBannersQuery = useQuery(propertyListAdBannersQueryDef({ activeCountryId: queryCountryId }));

  const belowBreadcrumbAdBanner = adBannersQuery?.data?.find(banner => banner?.placement === 'below_breadcrumb');
  const aboveFooterAdBanner = adBannersQuery?.data?.find(banner => banner?.placement === 'above_footer');
  const belowSidebarFilterAdBanner = adBannersQuery?.data?.find(banner => banner?.placement === 'sidebar_below_filters');

  return (
    <div>
      <NewBreadcrumb
        items={[{ label: t("search"), href: "/search" }]}
        title={t("propertySearchListing")}
        subtitle={`${t("thereAreCurrently")} ${totalItems} ${t("properties")}.`}
      />
      <div className="container mx-auto px-4 py-12 md:px-6">
        {belowBreadcrumbAdBanner && (
          <div className="mb-12"
            onClick={() => {
              if (belowBreadcrumbAdBanner?.external_link_url) {
                window.open(belowBreadcrumbAdBanner?.external_link_url, '_blank');
              } else if (belowBreadcrumbAdBanner?.property?.slug_id) {
                router.push(resolveLocalizedUrl(`/property-details/${belowBreadcrumbAdBanner?.property?.slug_id}`, router));
              }
            }}
          >
            <ImageWithPlaceholder
              src={belowBreadcrumbAdBanner?.image}
              alt="Ad Below Breadcrumb"
              width={1920}
              height={350}
              className={`w-full h-full aspect-[1920/350] object-cover rounded-2xl border border-border shadow-card hover:shadow-card-hover transition-shadow ${belowBreadcrumbAdBanner?.external_link_url || belowBreadcrumbAdBanner?.property?.slug_id ? 'cursor-pointer' : ''}`}

            />
          </div>
        )}
        <div className="mb-6">
          <UnifiedSearchFilterBar
            initialFilters={{ q: filterParams?.keywords || "", city: filterParams?.city || "" }}
            totalCount={totalItems}
            onSearchChange={(filters) => {
              const nextQuery = { ...router.query };
              let changed = false;
              const applyParam = (key, value) => {
                if (value === undefined) return;
                const str = value === null || value === "" ? "" : String(value);
                if (str) {
                  if (nextQuery[key] !== str) {
                    nextQuery[key] = str;
                    changed = true;
                  }
                } else if (nextQuery[key] !== undefined) {
                  delete nextQuery[key];
                  changed = true;
                }
              };
              applyParam("keywords", filters?.q);
              applyParam("city", filters?.city);
              applyParam("bhk", filters?.bhk);
              applyParam("min_price", filters?.price_min);
              applyParam("max_price", filters?.price_max);
              applyParam("sort", filters?.sort_by);
              applyParam("rera_verified", filters?.rera_verified_only ? "1" : "");
              if (changed) {
                router.push({ pathname: router.pathname, query: nextQuery }, undefined, { shallow: true });
              }
            }}
          />
        </div>
        <StoriesRail />
        <FilterTopBar
          itemCount={properties.length} // Use properties.length directly
          totalItems={totalItems}
          viewType={viewType}
          sortBy={sortBy}
          setViewType={setViewType}
          setSortBy={setSortBy}
          onOpenFilters={() => setIsFilterSheetOpen(true)}
          showSortBy={true}
          showFilterButton={true}
        />
        <div className="mt-4 grid grid-cols-12 gap-4">
          {/* Mobile Filter Sheet */}
          <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
            <SheetContent
              side={isRtl ? "left" : "right"}
              className="flex h-full w-full flex-col place-content-center !p-0 [&>button]:hidden"
            >
              <div className="overflow-y-auto no-scrollbar h-full p-2 ">
                <PropertySideFilter
                  showBorder={false}
                  onFilterApply={handleFilterApply}
                  handleClearFilter={handleClearFilter}
                  currentFilters={filterParams || {}} // Pass derived filters
                  hideFilter={false}
                  hideFilterType={"search"}
                  isMobileSheet={isFilterSheetOpen}
                  setIsFilterSheetOpen={setIsFilterSheetOpen}
                  popoverSide="top"
                />
              </div>
            </SheetContent>
          </Sheet>

          {/* Side Filter - Hidden on mobile */}
          <div className="hidden xl:block sticky col-span-12 xl:top-[15vh] xl:col-span-3 xl:self-start xl:max-h-[82vh] xl:overflow-y-auto rounded-xl">
            <PropertySideFilter
              onFilterApply={handleFilterApply}
              handleClearFilter={handleClearFilter}
              currentFilters={filterParams || {}} // Pass derived filters
              hideFilter={false}
              hideFilterType={"search"}
            />
            {belowSidebarFilterAdBanner && (
              <div className="mt-6"
                onClick={() => {
                  if (belowSidebarFilterAdBanner?.external_link_url) {
                    window.open(belowSidebarFilterAdBanner?.external_link_url, '_blank');
                  } else if (belowSidebarFilterAdBanner?.property?.slug_id) {
                    router.push(resolveLocalizedUrl(`/property-details/${belowSidebarFilterAdBanner?.property?.slug_id}`, router));
                  }
                }}
              >
                <ImageWithPlaceholder
                  src={belowSidebarFilterAdBanner?.image}
                  alt="Ad Below Sidebar Filter"
                  width={387}
                  height={587}
                  className={`w-full h-full aspect-[387/587] object-cover rounded-2xl border border-border shadow-card hover:shadow-card-hover transition-shadow ${belowSidebarFilterAdBanner?.external_link_url || belowSidebarFilterAdBanner?.property?.slug_id ? 'cursor-pointer' : ''}`}
                />
              </div>
            )}
          </div>
          <div className="min-w-0 col-span-12 xl:col-span-9">
            {/* Initial loading skeletons */}
            {propertyListQuery.isLoading && viewType === "grid" && (
              <div className="grid grid-cols-1 gap-4 place-items-center md:grid-cols-2 lg:grid-cols-3">
                {[...Array(12)].map((_, index) => (
                  <VerticlePropertyCardSkeleton key={index} />
                ))}
              </div>
            )}
            {propertyListQuery.isLoading && viewType !== "grid" && (
              <div className="flex flex-col gap-4">
                {[...Array(6)].map((_, index) => (
                  <PropertyHorizontalCardSkeleton key={index} />
                ))}
              </div>
            )}

            {/* Property list */}
            {!propertyListQuery.isLoading && (
              viewType === "grid" ? (
                <div className="grid grid-cols-1 w-full sm:grid-cols-2 place-items-center gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {properties.map((property) => (
                    <PropertyVerticalCard key={property.id} property={property} handlePropertyLike={handlePropertyLike} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {properties.map((property) => (
                    <PropertyHorizontalCard key={property.id} property={property} handlePropertyLike={handlePropertyLike} />
                  ))}
                </div>
              )
            )}

            {!propertyListQuery.isLoading && properties.length === 0 && (
              <NoDataFound />
            )}

            {/* Skeletons for "Load More" */}
            {loadingMore && viewType === "grid" && (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(3)].map((_, index) => (
                  <VerticlePropertyCardSkeleton key={`load-more-${index}`} />
                ))}
              </div>
            )}
            {loadingMore && viewType !== "grid" && (
              <div className="mt-4 flex flex-col gap-4">
                {[...Array(2)].map((_, index) => (
                  <PropertyHorizontalCardSkeleton key={`load-more-${index}`} />
                ))}
              </div>
            )}

            {/* Load More Button */}
            {hasMore && !propertyListQuery.isLoading && !loadingMore && (
              <div className="mt-8 flex justify-center">
                <Button
                  onClick={loadMore}
                  className="border font-semibold text-base rounded-xl px-6 py-2.5 brandBorder bg-card brandColor shadow-soft-xs hover:primaryBg hover:text-white hover:border-transparent focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t("loadMore")} {t("listing")}
                </Button>
              </div>
            )}
          </div>
        </div>
        {aboveFooterAdBanner && (
          <div className="mt-12"
            onClick={() => {
              if (aboveFooterAdBanner?.external_link_url) {
                window.open(aboveFooterAdBanner?.external_link_url, '_blank');
              } else if (aboveFooterAdBanner?.property?.slug_id) {
                router.push(resolveLocalizedUrl(`/property-details/${aboveFooterAdBanner?.property?.slug_id}`, router));
              }
            }}
          >
            <ImageWithPlaceholder
              src={aboveFooterAdBanner?.image}
              alt="Ad Above Footer"
              width={1920}
              height={350}
              className={`w-full h-full aspect-[1920/350] object-cover rounded-2xl border border-border shadow-card hover:shadow-card-hover transition-shadow ${aboveFooterAdBanner?.external_link_url || aboveFooterAdBanner?.property?.slug_id ? 'cursor-pointer' : ''}`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;