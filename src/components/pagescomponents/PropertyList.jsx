"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { useSelector, useDispatch } from "react-redux";

const PropertiesOnMap = dynamic(() => import("../properties-on-map/PropertiesOnMap"), { ssr: false });
const HomePropertiesOnMap = dynamic(() => import("../homepagesections/HomePropertiesOnMap"), { ssr: false });
import { setLockedFilter } from "@/redux/slices/propertyListSlice";
import { clearLocationAction } from "@/redux/slices/locationSlice";
import Layout from "../layout/Layout";
import PropertySideFilter from "./PropertySideFilter";
import PropertyListing from "./PropertyListing";
import { useTranslation } from "@/components/context/TranslationContext";
import { getCategoriesApi, getPropertyListApi } from "@/api/apiRoutes";
import { propertyListQueryDef, propertyListAdBannersQueryDef } from "@/lib/propertyListQueries";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import { useRouter } from "next/router";
import { VerticlePropertyCardSkeleton } from "../skeletons";
import PropertyHorizontalCardSkeleton from '../skeletons/PropertyHorizontalCardSkeleton';
import FilterTopBarSkeleton from "../skeletons/FilterTopBarSkeleton";
import FilterTopBar from "../reusable-components/FilterTopBar";

import { generateBase64FilterUrl, buildPropertyApiParams, resolveLocalizedUrl } from "@/utils/helperFunction";
import { buildPropertyListFilters } from "@/utils/propertyListFilters";
import { useQuery } from "@tanstack/react-query";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import StoriesRail from "../stories/StoriesRail";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useActiveLocale } from "@/hooks/useActiveLocale";

import { useActiveCountryId } from "@/hooks/useActiveCountryId";

// Module-level so it survives the Layout unmount/remount during a country's language switch.
let lastCountryIdForActiveLocationFilter;

const PropertyList = ({ isCategoryPage, isCityPage, initialCategoryId }) => {
  const t = useTranslation();
  const router = useRouter();
  const dispatch = useDispatch();
  const { lang, slug } = router?.query || {};
  const isRtl = useSSRSafeIsRTL();

  const lockedFilter = useSelector((state) => state.propertyListFilters?.lockedFilter);
  const determinedLock = lockedFilter || (isCityPage ? "location" : null);

  useEffect(() => {
    return () => {
      dispatch(setLockedFilter(null));
    };
  }, [dispatch]);

  // Get location data from Redux store
  const locationData = useSelector((state) => state.location);

  // Country switch re-scopes every listing API call via the X-Country-Id header.
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
  // SSR-safe snapshot for the listing query's queryKey — see useActiveCountryId.
  const queryCountryId = useActiveCountryId();
  // Flips false during a country's language switch — wait for it before clearing/refetching.
  const isLanguageLoaded = useSelector((state) => state.LanguageSettings?.isLanguageLoaded);
  const language = useActiveLocale();
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const listingLayout = webSettings?.real_estate_property_listing_layout || "sidebar";


  const citySlug = slug;
  const categorySlug = slug;
  // --- Local State for Data & UI ---
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [viewType, setViewType] = useState("list");
  const [sortBy, setSortBy] = useState("newest");
  const limit = 9;
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [adBanners, setAdBanners] = useState([]);
  // null = not yet resolved (only relevant on category pages); "" = not applicable. GSSP resolves the id server-side and seeds it as initialCategoryId so the client's first render matches SSR HTML instead of starting null — that mismatch (SSR StoriesRail with real data vs client skipping/skeletoning it) was a hydration bug.
  const [categoryId, setCategoryId] = useState(
    isCategoryPage ? (initialCategoryId !== undefined ? initialCategoryId : null) : ""
  );
  // Tracks which categorySlug initialCategoryId was seeded for, so the resolve effect below doesn't re-fetch an id the server already gave us.
  const seededCategorySlugRef = useRef(
    isCategoryPage && initialCategoryId !== undefined ? categorySlug : null
  );

  // Resolve the numeric category id from the category slug for the stories rail; StoriesRail only renders once this resolves, firing a single get-stories call with the correct category_id instead of once with "" then again once resolved.
  useEffect(() => {
    if (!isCategoryPage || !categorySlug) {
      setCategoryId("");
      return;
    }

    if (seededCategorySlugRef.current === categorySlug) {
      return;
    }

    setCategoryId(null);

    const resolveCategoryId = async () => {
      try {
        const res = await getCategoriesApi({ slug_id: categorySlug });
        if (res && !res?.error) {
          setCategoryId(res?.data?.[0]?.id || "");
        }
      } catch (error) {
        console.error("Error resolving category id:", error);
      } finally {
        seededCategorySlugRef.current = categorySlug;
      }
    };

    resolveCategoryId();
  }, [isCategoryPage, categorySlug]);

  // Helper function to initialize filters from router.query (replacing searchParams)
  const initializeFiltersFromQuery = useCallback(() => {
    return buildPropertyListFilters({
      query: router?.query || {},
      isCityPage,
      citySlug,
      isCategoryPage,
      categorySlug,
      lockedFilter,
      locationData,
    });
  }, [router?.query, citySlug, categorySlug, isCityPage, isCategoryPage, locationData, lockedFilter]);

  const [filters, setFilters] = useState(initializeFiltersFromQuery);
  // Sync filters with router.query changes
  useEffect(() => {
    if (router?.isReady) {
      const newFilters = initializeFiltersFromQuery();
      setFilters(newFilters);
      setOffset(0); // Reset offset when filters change from URL
    }
  }, [router?.isReady, initializeFiltersFromQuery]);

  useEffect(() => {
    // Wait for language to finish loading — racing router.replace against Header's own navigation corrupts the URL.
    if (!router?.isReady || !isLanguageLoaded) return;

    const isFirstSighting = lastCountryIdForActiveLocationFilter === undefined;
    const countryChanged = !isFirstSighting && lastCountryIdForActiveLocationFilter !== activeCountryId;
    lastCountryIdForActiveLocationFilter = activeCountryId;

    if (!countryChanged) return;

    // Full reset on country change — city stays (route-derived), everything else clears.
    const clearedFilters = {
      property_type: "",
      listing_type: "",
      listing_type_id: "",
      category_id: "",
      category_slug_id: isCategoryPage ? (categorySlug || "") : "",
      city: isCityPage ? (citySlug || "") : "",
      state: "",
      country: "",
      min_price: "",
      max_price: "",
      posted_since: "",
      promoted: false,
      keywords: "",
      amenities: [],
      nearby_places: [],
      is_premium: false,
      latitude: undefined,
      longitude: undefined,
      radius: undefined,
      most_viewed: "",
      most_liked: "",
    };

    dispatch(clearLocationAction());
    dispatch(setLockedFilter(null));
    setFilters(clearedFilters);
    setOffset(0);

    try {
      // Spread current query so we never clobber the `lang` Header's navigation already settled on.
      const query = { ...router.query };
      delete query.filters;
      const base64Filters = generateBase64FilterUrl(clearedFilters, {
        isCityPage,
        citySlug,
        sortBy,
        isCategoryPage,
        categorySlug,
      });
      if (base64Filters) query.filters = base64Filters;

      router.replace(
        { pathname: `/properties/`, query },
        `/properties/?${new URLSearchParams(query).toString()}`,
        { shallow: true }
      );
    } catch (error) {
      console.error("Error clearing location filter after country change:", error);
    }
  }, [activeCountryId, router?.isReady, isLanguageLoaded, determinedLock, filters.city, filters.state, filters.country, filters.latitude, filters.longitude]);

  const pageOneApiParams = buildPropertyApiParams(filters, {
    isCityPage,
    citySlug,
    isCategoryPage,
    categorySlug,
    sortBy,
    limit,
    offset: 0,
  });

  const propertyListQuery = useQuery(propertyListQueryDef(pageOneApiParams, queryCountryId, language));

  // Seeded directly from propertyListQuery.data (lazy initializer, first render) rather than only via an effect — effects never run during SSR, so gating this behind one meant SSR HTML always showed the empty state regardless of the SSR prefetch. setFilteredProperties is also used by PropertyListing for optimistic favorite-toggle updates, so it must stay real state, not derived fresh each render.
  const [filteredProperties, setFilteredProperties] = useState(() => propertyListQuery.data?.data || []);
  const [totalCount, setTotalCount] = useState(() => propertyListQuery.data?.total || 0);
  const [hasMore, setHasMore] = useState(
    () => (propertyListQuery.data?.total || 0) > (propertyListQuery.data?.data?.length || 0)
  );

  // Resyncs local state whenever the query's data changes post-mount — a genuine filter/sort change (new queryKey) or a client-side refetch.
  useEffect(() => {
    if (!propertyListQuery.data || propertyListQuery.data?.error) return;
    setFilteredProperties(propertyListQuery.data?.data || []);
    setTotalCount(propertyListQuery.data?.total || 0);
    setOffset(0);
    setHasMore(propertyListQuery.data?.total > (propertyListQuery.data?.data?.length || 0));
  }, [propertyListQuery.data]);

  // --- Breadcrumb Title State (Derived from props) ---
  const [breadcrumbTitle, setBreadcrumbTitle] = useState(() => {
    if (isCityPage)
      return `${t("propertiesIn")} ${citySlug?.charAt(0)?.toUpperCase() + citySlug?.slice(1)}`;
    if (isCategoryPage)
      return `${t("category")}: ${categorySlug?.charAt(0)?.toUpperCase() + categorySlug?.slice(1)}`;
    return t("allProperties");
  });

  // Update breadcrumb if props change after initial load
  useEffect(() => {
    if (isCityPage)
      setBreadcrumbTitle(
        `${t("propertiesIn")} ${citySlug?.charAt(0)?.toUpperCase() + citySlug?.slice(1)}`,
      );
    else if (isCategoryPage)
      setBreadcrumbTitle(
        `${categorySlug?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} ${t("properties")}`,
      );
    else setBreadcrumbTitle(t("allProperties"));
  }, [isCityPage, isCategoryPage, citySlug, categorySlug, t]);

  // Check if filters are active (excluding context-based filters)
  const hasActiveFilters = (() => {
    return (
      filters.keywords !== "" ||
      filters.property_type !== "" ||
      (filters.listing_type || "") !== "" ||
      (filters.listing_type_id || "") !== "" ||
      filters.category_id !== "" ||
      filters.min_price !== "" ||
      filters.max_price !== "" ||
      filters.posted_since !== "" ||
      filters.promoted ||
      (filters.amenities && filters.amenities.length > 0) ||
      (filters.city && filters.city !== citySlug) ||
      filters.state !== "" ||
      filters.country !== "" ||
      filters.is_premium ||
      filters.most_viewed !== "" ||
      filters.most_liked !== "" ||
      (filters.latitude !== undefined && filters.latitude !== locationData?.latitude) ||
      (filters.longitude !== undefined && filters.longitude !== locationData?.longitude) ||
      (filters.radius !== undefined && filters.radius !== (locationData?.radius ? parseInt(locationData.radius) : undefined))
    );
  })();

  // Helper function to check if two filter objects are equivalent (still used by handleClearFilter below to skip a no-op clear)
  const areFiltersEqual = (filters1, filters2) => {
    if (!filters1 || !filters2) return false;

    const basicProps = [
      'property_type', 'listing_type', 'listing_type_id', 'category_id', 'category_slug_id', 'city',
      'state', 'country', 'min_price', 'max_price', 'posted_since',
      'promoted', 'keywords', 'is_premium', 'latitude', 'longitude', 'radius',
      'most_viewed', 'most_liked'
    ];

    for (const prop of basicProps) {
      if (filters1[prop] !== filters2[prop]) return false;
    }

    const amenities1 = filters1.amenities || [];
    const amenities2 = filters2.amenities || [];

    if (amenities1.length !== amenities2.length) return false;

    const sortedAmenities1 = [...amenities1].sort();
    const sortedAmenities2 = [...amenities2].sort();

    for (let i = 0; i < sortedAmenities1.length; i++) {
      if (sortedAmenities1[i] !== sortedAmenities2[i]) return false;
    }

    return true;
  };

  // Fetches subsequent pages only — page 1 is owned by propertyListQuery above (react-query, SSR-prefetchable); this stays a plain imperative fetch appended to local state, matching the pre-existing "load more" behavior exactly.
  const loadMoreData = useCallback(async () => {
    try {
      setLoadingMore(true);
      const currentOffset = offset + limit;
      const apiParams = buildPropertyApiParams(filters, {
        isCityPage,
        citySlug,
        isCategoryPage,
        categorySlug,
        sortBy,
        limit,
        offset: currentOffset,
      });

      const res = await getPropertyListApi(apiParams);

      if (!res?.error) {
        setFilteredProperties((prevProperties) => [...prevProperties, ...(res?.data || [])]);
        setOffset(currentOffset);
        setTotalCount(res?.total || 0);
        setHasMore(res?.total > currentOffset + (res?.data?.length || 0));
      } else {
        console.error("API returned an error:", res?.error);
      }

    } catch (error) {
      console.error("Error fetching more property data:", error);
    } finally {
      setLoadingMore(false);
    }
  }, [filters, offset, limit, isCityPage, citySlug, isCategoryPage, categorySlug, sortBy]);




  // Helper function to check if filters have any active values (excluding context-based defaults)
  const hasActiveFiltersForUrl = (filters) => {
    return (
      filters.keywords !== "" ||
      filters.property_type !== "" ||
      (filters.listing_type || "") !== "" ||
      (filters.listing_type_id || "") !== "" ||
      filters.category_id !== "" ||
      filters.min_price !== "" ||
      filters.max_price !== "" ||
      filters.posted_since !== "" ||
      filters.promoted ||
      (filters.amenities && filters.amenities.length > 0) ||
      (filters.city && filters.city !== citySlug) ||
      filters.state !== "" ||
      filters.country !== "" ||
      filters.is_premium ||
      (filters.latitude !== undefined && filters.latitude !== locationData?.latitude) ||
      (filters.longitude !== undefined && filters.longitude !== locationData?.longitude) ||
      (filters.radius !== undefined && filters.radius !== (locationData?.radius ? parseInt(locationData.radius) : undefined))
    );
  };

  // Handle filter apply. Only updates the URL (router.push below) — filters state is derived solely from router.query by the effect above. Calling setFilters here too used to fire propertyListQuery's refetch immediately, then a second time once router.push landed and the effect re-derived (a new object reference) filters from the URL — two real requests for one filter change. Matches src/components/search/Search.jsx's handleFilterApply, which never had this bug.
  const handleFilterApply = (newFilters) => {
    // If it's a city page, do not pass/preserve latitude, longitude, and range
    const updatedFilters = {
      ...newFilters,
      ...(isCityPage ? {
        latitude: undefined,
        longitude: undefined,
        radius: undefined,
      } : {})
    };

    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    const options = {
      isCityPage,
      citySlug,
      sortBy,
      isCategoryPage,
      categorySlug
    };
    const base64Filters = generateBase64FilterUrl(updatedFilters, options);

    // Update URL with new filters
    try {
      const query = { lang: lang || 'en' };

      if (base64Filters) {
        query.filters = base64Filters;
      }

      router?.push(
        {
          pathname: `/properties/`,
          query: query
        },
        `/properties/?${new URLSearchParams(query).toString()}`
      );
    } catch (error) {
      console.error("Error updating URL with filters:", error);
    }
  };

  // Same "URL only" rule as handleFilterApply above — see that comment for why the local setFilters call was removed.
  const handleClearFilter = useCallback(() => {
    const locked = lockedFilter || (isCityPage ? "location" : null);

    // Reset filters to empty state but keep context filters and locked filters
    const clearedFilters = {
      property_type: "",
      listing_type: "",
      listing_type_id: "",
      category_id: "",
      category_slug_id: categorySlug || "",
      city: isCityPage ? (citySlug || "") : (locked === "location" ? (filters.city || citySlug || "") : (citySlug || "")),
      state: isCityPage ? "" : (locked === "location" ? (filters.state || "") : ""),
      country: isCityPage ? "" : (locked === "location" ? (filters.country || "") : ""),
      min_price: "",
      max_price: "",
      posted_since: "",
      promoted: locked === "featured" ? filters.promoted : false,
      keywords: "",
      amenities: [],
      is_premium: locked === "premium" ? filters.is_premium : false,
      latitude: (isCityPage || locked !== "location") ? undefined : (filters.latitude || locationData?.latitude),
      longitude: (isCityPage || locked !== "location") ? undefined : (filters.longitude || locationData?.longitude),
      radius: (isCityPage || locked !== "location") ? undefined : (filters.radius || (locationData?.radius ? parseInt(locationData.radius) : undefined)),
      most_viewed: locked === "most_viewed" ? filters.most_viewed : "",
      most_liked: locked === "most_liked" ? filters.most_liked : "",
    };

    // Check if filters are already cleared to prevent unnecessary updates
    if (areFiltersEqual(filters, clearedFilters)) {
      return;
    }

    setIsFilterSheetOpen(false);

    // Navigate to clean URL but keep locked parameters and re-encoded filters; filters state itself is left to the router.query-driven effect above, same reasoning as handleFilterApply.
    try {
      const query = { lang: lang || 'en' };

      const base64Filters = generateBase64FilterUrl(clearedFilters, {
        isCityPage,
        citySlug,
        sortBy,
        isCategoryPage,
        categorySlug
      });

      if (base64Filters) {
        query.filters = base64Filters;
      }

      router?.push(
        {
          pathname: `/properties/`,
          query: query
        },
        `/properties/?${new URLSearchParams(query).toString()}`
      );
    } catch (error) {
      console.error("Error updating URL after clearing filters:", error);
    }
  }, [router, citySlug, categorySlug, filters, lang, isCityPage, isCategoryPage, generateBase64FilterUrl, sortBy, lockedFilter]);

  const loadMore = () => {
    if (loadingMore || !hasMore) return;
    loadMoreData();
  };

  const handleLoadMore = () => {
    loadMore();
  };

  const handleSetViewType = (newViewType) => {
    setViewType(newViewType);
  };

  const adBannersQuery = useQuery(propertyListAdBannersQueryDef({ activeCountryId: queryCountryId }));

  const belowBreadcrumbAdBanner = adBannersQuery?.data?.find(banner => banner?.placement === 'below_breadcrumb');
  const aboveFooterAdBanner = adBannersQuery?.data?.find(banner => banner?.placement === 'above_footer');
  const belowSidebarFilterAdBanner = adBannersQuery?.data?.find(banner => banner?.placement === 'sidebar_below_filters');

  // --- JSX Return ---
  if (listingLayout === "half-map") {
    return (
      <Layout>
        <PropertiesOnMap />
      </Layout>
    );
  }

  return (
    <Layout>
      <NewBreadcrumb
        title={breadcrumbTitle}
        items={[
          {
            href: `/${citySlug ? citySlug : router?.asPath?.split("/")[1] || ""}`,
            label: breadcrumbTitle,
          },
        ]}
      />

      <div className="container mx-auto px-4 py-8">
        {belowBreadcrumbAdBanner && (
          <div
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
              className={`w-full h-full aspect-[1920/350] object-cover rounded-lg md:rounded-2xl ${belowBreadcrumbAdBanner?.external_link_url || belowBreadcrumbAdBanner?.property?.slug_id ? 'cursor-pointer' : ''} `}
            />
          </div>
        )}
        {/* <NewBreadcrumb title={breadcrumbTitle} /> */}


        {(!isCategoryPage || categoryId !== null) && (
          <StoriesRail category_id={isCategoryPage ? categoryId : ""} />
        )}

        {listingLayout === "top-map" && (
          <div className="my-6">
            <HomePropertiesOnMap data={filteredProperties} title={t("propertiesOnMap") || "Properties On Map"} />
          </div>
        )}

        <div className="grid grid-cols-12 gap-5 mt-5">
          {/* Mobile Filter Button - Only visible on mobile */}
          <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
            <SheetContent
              side={isRtl ? "left" : "right"}
              className="flex h-full w-full flex-col !p-0 [&>button]:hidden"
            >
              <div className="overflow-y-auto no-scrollbar h-full p-2">
                <PropertySideFilter
                  showBorder={false}
                  onFilterApply={handleFilterApply}
                  handleClearFilter={handleClearFilter}
                  currentFilters={filters}
                  isMobileSheet={true}
                  setIsFilterSheetOpen={setIsFilterSheetOpen}
                  locked={determinedLock}
                  citySlug={isCityPage ? citySlug : null}
                  // This sheet fills most of a phone screen, leaving no room to either side.
                  popoverSide="top"
                />
              </div>
            </SheetContent>
          </Sheet>

          {/* Side Filter - Hidden on mobile */}
          <div className="hidden xl:block xl:col-span-3">
            <div className="sticky top-32 max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-xl">
              <PropertySideFilter
                onFilterApply={handleFilterApply}
                handleClearFilter={handleClearFilter}
                currentFilters={filters}
                locked={determinedLock}
                citySlug={isCityPage ? citySlug : null}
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
                    className={`w-full h-full aspect-[387/587] object-cover rounded-2xl ${belowSidebarFilterAdBanner?.external_link_url || belowSidebarFilterAdBanner?.property?.slug_id ? 'cursor-pointer' : ''}`}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="min-w-0 col-span-12 xl:col-span-9">
            {/* Filter Top Bar */}
            {propertyListQuery.isLoading ? (
              <FilterTopBarSkeleton />
            ) : (
              <FilterTopBar
                itemCount={filteredProperties.length}
                totalItems={totalCount}
                viewType={viewType}
                setViewType={handleSetViewType}
                sortBy={sortBy}
                setSortBy={setSortBy}
                onOpenFilters={() => setIsFilterSheetOpen(true)}
                showFilterButton={true}
                showSortBy={true}
              />
            )}

            {/* Property Listings */}
            {propertyListQuery.isLoading ? (
              <div className={`grid gap-4 mt-4 ${viewType === 'list' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
                {[...Array(viewType === 'list' ? 3 : 9)].map((_, index) => (
                  viewType === 'list' ? <PropertyHorizontalCardSkeleton key={index} /> : <VerticlePropertyCardSkeleton key={index} />
                ))}
              </div>
            ) : (
              <PropertyListing
                properties={filteredProperties}
                setFilteredProperties={setFilteredProperties}
                totalCount={totalCount}
                onOpenFilters={() => setIsFilterSheetOpen(true)}
                hasActiveFilters={hasActiveFilters}
                viewType={viewType}
                setViewType={handleSetViewType}
              />
            )}

            {/* Load More Button */}
            {hasMore && !propertyListQuery.isLoading && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="brandColor brandBorder hover:border-transparent hover:primaryBg hover:text-primary-foreground my-5 rounded-xl border bg-transparent px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {loadingMore ? t("loadingMore") : t("loadMore")}
                </button>
              </div>
            )}
          </div>
        </div>
        {aboveFooterAdBanner && (
          <div className="col-span-12 my-3 lg:mt-3 lg:mb-4"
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
              className={`w-full h-full aspect-[1920/350] object-cover rounded-lg lg:rounded-2xl ${aboveFooterAdBanner?.external_link_url || aboveFooterAdBanner?.property?.slug_id ? 'cursor-pointer' : ''}`}
            />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default PropertyList;
