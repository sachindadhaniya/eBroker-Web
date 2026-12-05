"use client";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "../context/TranslationContext";
import { getAllProjectsApi } from "@/api/apiRoutes";
import ProjectCardWithSwiper from "../cards/ProjectCardWithSwiper";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import { NewBreadcrumbSkeleton, ProjectCardSkeleton } from "../skeletons";
import NoDataFound from "../no-data-found/NoDataFound";
import { useSelector, useDispatch } from "react-redux";
import { setLockedFilter } from "@/redux/slices/propertyListSlice";
import { decodeBase64FilterUrl, getCamelCaseSlug, buildProjectFilters, getPostedSinceString } from "@/utils/helperFunction";
import ProjectSideFilter from "../pagescomponents/ProjectSideFilter";
import PropertySideFilterSkeleton from "../skeletons/PropertySideFilterSkeleton";
import { Sheet, SheetContent } from "../ui/sheet";
import FilterTopBarSkeleton from "../skeletons/FilterTopBarSkeleton";
import FilterTopBar from "../reusable-components/FilterTopBar";
import StoriesRail from "../stories/StoriesRail";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useQuery } from "@tanstack/react-query";
import { projectListingQueryDef } from "@/lib/projectListingQueries";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useActiveCountryId } from "@/hooks/useActiveCountryId";

// Module-level so it survives the Layout unmount/remount during a country's language switch.
let lastCountryIdForActiveLocationFilter;

// Get slug-specific flags — same mapping pages/projects/[slug]'s getServerSideProps uses, so the queryKey here matches the one prefetched server-side.
const getSlugFlags = (currentSlug) => {
  switch (currentSlug) {
    case "featured-projects":
      return { promoted: 1, most_viewed: 0, most_liked: 0, admin_curated: 0 };
    case "most-viewed-projects":
      return { promoted: 0, most_viewed: 1, most_liked: 0, admin_curated: 0 };
    case "most-favourite-projects":
      return { promoted: 0, most_viewed: 0, most_liked: 1, admin_curated: 0 };
    case "curated-projects":
      return { promoted: 0, most_viewed: 0, most_liked: 0, admin_curated: 1 };
    default:
      return { promoted: 0, most_viewed: 0, most_liked: 0, admin_curated: 0 };
  }
};

const ViewAllProjectListing = () => {
  const router = useRouter();
  const t = useTranslation();
  const dispatch = useDispatch();
  const { lang } = router?.query || {};
  const isRtl = useSSRSafeIsRTL();

  const slug = router?.query?.slug;

  const reduxLocked = useSelector((state) => state.propertyListFilters?.lockedFilter);
  // Country switch re-scopes every listing API call via the X-Country-Id header.
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id);
  // SSR-safe snapshot for the listing query's queryKey — see useActiveCountryId.
  const queryCountryId = useActiveCountryId();
  // Flips false during a country's language switch — wait for it before clearing/refetching.
  const isLanguageLoaded = useSelector((state) => state.LanguageSettings?.isLanguageLoaded);
  const language = useActiveLocale();
  let locked = reduxLocked;
  if (!locked) {
    if (slug === "featured-projects") locked = "featured";
    else if (slug === "most-viewed-projects") locked = "most_viewed";
    else if (slug === "most-favourite-projects") locked = "most_liked";
    else if (slug === "projects-nearby-city") locked = "location";
    else if (slug === "curated-projects") locked = "curated";
  }

  useEffect(() => {
    return () => {
      dispatch(setLockedFilter(null));
    };
  }, [dispatch]);

  const initializeFiltersFromQuery = useCallback(() => {
    const query = router?.query || {};
    const slugFlags = getSlugFlags(slug);

    if (query.filters) {
      try {
        const decodedFilters = decodeBase64FilterUrl(decodeURIComponent(query.filters));
        return {
          keywords: decodedFilters.search || "",
          category_id: decodedFilters.category_id || "",
          city: decodedFilters.location?.city || "",
          state: decodedFilters.location?.state || "",
          country: decodedFilters.location?.country || "",
          posted_since: getPostedSinceString(decodedFilters.posted_since),
          latitude: decodedFilters.location?.latitude || "",
          longitude: decodedFilters.location?.longitude || "",
          radius: decodedFilters.location?.radius || "",
          // most_viewed/most_liked/admin_curated: exclusively slug-controlled. promoted: slug on featured-projects, else URL.
          promoted: slug === "featured-projects" ? 1 : (decodedFilters.flags?.promoted || 0),
          is_premium: decodedFilters.flags?.get_all_premium_properties || 0,
          most_viewed: slugFlags.most_viewed,
          most_liked: slugFlags.most_liked,
          admin_curated: slugFlags.admin_curated,
          project_type: decodedFilters.project_type !== undefined ? decodedFilters.project_type : "",
        };
      } catch (error) {
        console.error("Error decoding filters from URL:", error);
      }
    }

    return {
      keywords: "",
      category_id: "",
      city: "",
      state: "",
      country: "",
      posted_since: "",
      latitude: "",
      longitude: "",
      radius: "",
      promoted: slugFlags.promoted,
      is_premium: locked === "premium" ? 1 : 0,
      most_viewed: slugFlags.most_viewed,
      most_liked: slugFlags.most_liked,
      admin_curated: slugFlags.admin_curated,
      project_type: "",
    };
  }, [router?.query, slug, locked]);

  const [filters, setFilters] = useState(initializeFiltersFromQuery);
  const [offset, setOffset] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);

  const limit = 12;

  // Sync filters (and reset pagination) whenever the URL changes — covers initial mount and client-side slug/filter navigation, matching PropertyList.jsx/ViewAllPropertyListing.jsx's equivalent effect.
  useEffect(() => {
    if (router.isReady) {
      setFilters(initializeFiltersFromQuery());
      setOffset(0);
    }
  }, [router.isReady, initializeFiltersFromQuery]);

  // Full reset on country change — filters clear, lock releases, effect above re-derives slug defaults once URL settles.
  useEffect(() => {
    // Wait for language to finish loading — racing router.replace against Header's own navigation corrupts the URL.
    if (!router.isReady || !isLanguageLoaded) return;

    const isFirstSighting = lastCountryIdForActiveLocationFilter === undefined;
    const countryChanged = !isFirstSighting && lastCountryIdForActiveLocationFilter !== activeCountryId;
    lastCountryIdForActiveLocationFilter = activeCountryId;

    if (!countryChanged) return;

    dispatch(setLockedFilter(null));

    try {
      const queryObj = { lang: lang };
      router.replace(
        { pathname: `/projects/${slug}`, query: queryObj },
        `/projects/${slug}?${new URLSearchParams(queryObj).toString()}`,
        { shallow: true }
      );
    } catch (error) {
      console.error("Error clearing filters after country change:", error);
    }
  }, [activeCountryId, router.isReady, isLanguageLoaded, slug, lang]);

  const slugFlags = getSlugFlags(slug);
  const pageOneOptions = {
    latitude: filters.latitude,
    longitude: filters.longitude,
    radius: filters.radius,
    limit,
    offset: 0,
    slugFlags,
  };

  // Page 1 is owned by react-query — SSR-prefetched by pages/projects/[slug]'s getServerSideProps, so the first paint already has full listing HTML.
  const projectListingQuery = useQuery(projectListingQueryDef(filters, pageOneOptions, queryCountryId, language));

  // Seeded from the query's data via lazy initializer (runs on first render) so SSR-hydrated data shows up immediately.
  const [projectData, setProjectData] = useState(() => projectListingQuery.data?.data || []);
  const [totalItems, setTotalItems] = useState(() => projectListingQuery.data?.total || 0);
  const [hasMoreData, setHasMoreData] = useState(
    () => (projectListingQuery.data?.total || 0) > (projectListingQuery.data?.data?.length || 0)
  );

  // Resyncs local state whenever the query's data changes — a genuine filter/slug change (new queryKey) or a client-side refetch.
  useEffect(() => {
    if (!projectListingQuery.data || projectListingQuery.data?.error) return;
    setProjectData(projectListingQuery.data?.data || []);
    setTotalItems(projectListingQuery.data?.total || 0);
    setOffset(0);
    setHasMoreData((projectListingQuery.data?.total || 0) > (projectListingQuery.data?.data?.length || 0));
  }, [projectListingQuery.data]);

  // Fetches subsequent pages only — page 1 is owned by the query above (react-query, SSR-prefetchable); this stays a plain imperative fetch appended to local state, matching the pre-existing "load more" behavior.
  const loadMoreData = useCallback(async () => {
    try {
      setLoadingMore(true);
      const currentOffset = offset + limit;

      const { encodedFilters } = buildProjectFilters(filters, {
        latitude: filters?.latitude,
        longitude: filters?.longitude,
        radius: filters?.radius,
        slugFlags,
      });

      const apiParams = {
        limit: limit.toString(),
        offset: currentOffset.toString(),
      };
      if (encodedFilters) {
        apiParams.filters = encodedFilters;
      }

      const res = await getAllProjectsApi(apiParams);
      if (!res?.error) {
        setProjectData((prev) => [...prev, ...(res?.data || [])]);
        setOffset(currentOffset);
        setTotalItems(res?.total || 0);
        setHasMoreData((res?.total || 0) > currentOffset + (res?.data?.length || 0));
      }
    } catch (err) {
      console.error("Error fetching more project data:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [filters, offset, limit, slugFlags]);

  const handleLoadMore = () => {
    if (loadingMore || !hasMoreData) return;
    loadMoreData();
  };

  // Not a direct setFilters: ProjectSideFilter's newFilters omits slug flags, so URL push + initializeFiltersFromQuery is the sole source of truth that re-overlays them.
  const handleFilterApply = (newFilters) => {
    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    // Build URL filters — the URL change will trigger initializeFiltersFromQuery → setFilters → refetch
    const { encodedUrlFilters } = buildProjectFilters(newFilters, {
      latitude: filters.latitude,
      longitude: filters.longitude,
      radius: filters.radius,
      slugFlags
    });

    try {
      const queryObj = { lang: lang };
      if (encodedUrlFilters) queryObj.filters = encodedUrlFilters;

      router?.push(
        {
          pathname: `/projects/${slug}`,
          query: queryObj,
        },
        `/projects/${slug}?${new URLSearchParams(queryObj).toString()}`
      );
    } catch (error) {
      console.error("Error updating URL with filters:", error);
    }
  };

  // Handle clear filter
  const handleClearFilter = () => {
    if (isFilterSheetOpen) {
      setIsFilterSheetOpen(false);
    }

    // Preserve locked values
    const clearedFilters = {
      keywords: "",
      category_id: "",
      city: locked === "location" ? (filters.city || "") : "",
      state: locked === "location" ? (filters.state || "") : "",
      country: locked === "location" ? (filters.country || "") : "",
      posted_since: "",
      latitude: locked === "location" ? filters.latitude : "",
      longitude: locked === "location" ? filters.longitude : "",
      radius: locked === "location" ? filters.radius : "",
      promoted: locked === "featured" ? filters.promoted : slugFlags.promoted,
      is_premium: locked === "premium" ? filters.is_premium : 0,
      most_viewed: slugFlags.most_viewed,
      most_liked: slugFlags.most_liked,
      admin_curated: slugFlags.admin_curated,
      project_type: "",
    };

    // Deliberately does NOT setFilters — same reasoning as handleFilterApply above: the URL change below triggers initializeFiltersFromQuery → setFilters → refetch on its own.
    setOffset(0);

    const { encodedUrlFilters } = buildProjectFilters(clearedFilters, {
      latitude: clearedFilters.latitude,
      longitude: clearedFilters.longitude,
      radius: clearedFilters.radius,
      slugFlags
    });

    const queryObj = { lang: lang };
    if (encodedUrlFilters) queryObj.filters = encodedUrlFilters;

    router?.push(
      {
        pathname: `/projects/${slug}`,
        query: queryObj,
      },
      `/projects/${slug}?${new URLSearchParams(queryObj).toString()}`
    );
  };

  const initialLoading = projectListingQuery.isLoading;
  const isLoading = initialLoading || loadingMore;

  return (
    <main className="primaryBackgroundBg min-h-screen">
      {initialLoading ? (
        <NewBreadcrumbSkeleton />
      ) : (
        <NewBreadcrumb title={t(getCamelCaseSlug(slug))} items={[{ label: t(getCamelCaseSlug(slug)), href: `/projects/${slug}` }]} />
      )}

      <div className="container mx-auto px-4 py-8 md:py-12">
        <StoriesRail />

        <div className="grid grid-cols-12 gap-5 lg:gap-6">
          {/* Mobile Filter Sheet */}
          <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
            <SheetContent
              side={isRtl ? "left" : "right"}
              className="flex h-full w-full flex-col place-content-center border-surface-border bg-surface !p-0 [&>button]:hidden"
            >
              <div className="no-scrollbar h-full overflow-y-auto p-3">
                <ProjectSideFilter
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

          {/* Desktop Side Filter */}
          <div className="col-span-12 xl:col-span-3 xl:sticky xl:top-24 xl:self-start">
            <div className="hidden xl:block">
              {initialLoading ? (
                <PropertySideFilterSkeleton />
              ) : (
                <ProjectSideFilter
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

          {/* Project Listing */}
          <div className="col-span-12 h-fit xl:col-span-9">
            {/* Filter Top Bar */}
            {initialLoading ? (
              <FilterTopBarSkeleton />
            ) : (
              <FilterTopBar
                itemCount={projectData.length}
                totalItems={totalItems}
                onOpenFilters={() => setIsFilterSheetOpen(true)}
                showFilterButton={true}
                showItemCount={true}
                showSortBy={false}
                showViewToggle={false}
              />
            )}

            {/* Project Cards Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {/* Loading skeletons for initial load */}
              {isLoading && projectData.length === 0 && (
                <>
                  {[...Array(12)].map((_, index) => (
                    <ProjectCardSkeleton key={`skeleton-${index}`} />
                  ))}
                </>
              )}

              {/* No Data Found */}
              {!isLoading && projectData.length === 0 && (
                <div className="col-span-full flex items-center justify-center rounded-2xl border border-surface-border bg-surface p-8 shadow-card">
                  <NoDataFound title={t("noDataFound")} />
                </div>
              )}

              {/* Project Cards */}
              {(!isLoading || projectData.length > 0) && projectData.length > 0 && (
                projectData.map((project) => (
                  <ProjectCardWithSwiper key={project.id} data={project} />
                ))
              )}

              {/* Load more skeletons */}
              {isLoading && projectData.length > 0 && (
                <>
                  {[...Array(3)].map((_, index) => (
                    <ProjectCardSkeleton key={`load-more-skeleton-${index}`} />
                  ))}
                </>
              )}
            </div>

            {isLoading === false && hasMoreData ? (
              <div className="mt-8 flex w-full items-center justify-center text-center">
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-xl border border-s29-primary/30 bg-surface px-6 py-2.5 text-sm font-semibold text-s29-primary shadow-soft-xs transition-all duration-200 hover:border-transparent hover:bg-s29-primary hover:text-white hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={handleLoadMore}
                >
                  {t("loadMore")}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
};

export default ViewAllProjectListing;
