"use client";
import {
  getAllAgentsApi,
  getArticlesApi,
  getCategoriesApi,
} from "@/api/apiRoutes";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { categoriesListQueryDef, agentsListQueryDef, articlesListQueryDef, ssrAllListingsContextQueryDef } from "@/lib/allListingsQueries";
import ArticleCategoryFilter from "../article-filter/ArticleCategoryFilter";
import ArticleCategoryFilterSkeleton from "../skeletons/ArticleCategoryFilterSkeleton.jsx";
import ArticleHorizontalCardSkeleton from "../skeletons/ArticleHorizontalCardSkeleton";
import { useTranslation } from "../context/TranslationContext";
import { useSelector, useDispatch } from "react-redux";
import { useSSRSafeIsLocationBasedHomepageData } from "@/hooks/useSSRSafeIsLocationBasedHomepageData";
import { setArticleCategoryId } from "@/redux/slices/cacheSlice";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import AgentProfileCard from "../cards/AgentProfileCard";
import AgentsListToolbar from "./AgentsListToolbar";
import CategoryCard from "../cards/CategoryCard";
import ArticleHorizontalCard from "../cards/ArticleHorizontalCard";
import CategoryHorizontalCardSkeleton from "../skeletons/CategoryHorizontalCardSkeleton";
import AgentVerticleCardSkeleton from "../skeletons/AgentVerticleCardSkeleton";
import NoDataFound from "../no-data-found/NoDataFound";
import { useIsMobile } from "@/hooks/use-mobile";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useActiveCountryId } from "@/hooks/useActiveCountryId";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { generateAgentFiltersBase64, decodeAgentFiltersBase64 } from "@/utils/helperFunction";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import AgentSideFilter from "../pagescomponents/AgentSideFilter";

// agent-list prepends the admin account to the offset=0 page on top of `limit`, so page 1 holds limit+1 rows while `total` counts only real agents — counting that extra row against `total` hid Load More. Other slugs carry no is_admin row, so this is a no-op there.
const countPaginatedRows = (rows = []) => rows.filter((row) => !row?.is_admin).length;

const AllListings = () => {
  const t = useTranslation();
  const router = useRouter();
  const dispatch = useDispatch();
  const articleCatId = useSelector(
    (state) => state.cacheData?.articleCategoryId,
  );
  const language = useActiveLocale();
  // SSR-resolved login state until mount — see ssrAllListingsContextQueryDef: useAuthStatus()
  // reads Redux before redux-persist rehydrates (always false on first paint), which would
  // mismatch the server's queryKey and trigger an extra unauthenticated client refetch.
  const { data: ssrListingsContext } = useQuery(ssrAllListingsContextQueryDef());
  const liveIsUserLoggedIn = useAuthStatus();
  const activeCountryId = useSelector(state => state?.CountrySettings?.active_country?.id);
  // SSR-safe snapshot for the listing query's queryKey — see useActiveCountryId.
  const queryCountryId = useActiveCountryId();
  const location = useSelector(state => state?.location);
  const { slug } = router?.query;
  const limit = 8;
  const isMobile = useIsMobile();
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  // Persisted Redux value ignored until mount — SSR always resolves category_id "" (see [slug]/index.jsx), so using articleCatId on the first client render would diverge from the SSR queryKey and mismatch the hydrated article list.
  const [hasMounted, setHasMounted] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [agentsViewType, setAgentsViewType] = useState("grid");
  // List view isn't offered on mobile — falls back to grid even if agentsViewType is stale
  // "list" from a desktop-width selection before the viewport shrank.
  const effectiveAgentsViewType = isMobile ? "grid" : agentsViewType;
  // Seeded from the URL's ?filters= (shareable link/reload) rather than always starting
  // empty — same "URL is the source of truth" rule the category_id/location sync below follows.
  const initialAgentFilters = decodeAgentFiltersBase64(
    typeof router.query.filters === "string" ? decodeURIComponent(router.query.filters) : ""
  );
  const [agentSearch, setAgentSearch] = useState(() => initialAgentFilters.search || "");
  const [agentFilters, setAgentFilters] = useState(() => {
    const { search: _search, ...rest } = initialAgentFilters;
    return rest;
  });
  const [isAgentFilterSheetOpen, setIsAgentFilterSheetOpen] = useState(false);
  const isRtl = useSSRSafeIsRTL();
  const agentFiltersBase64 = generateAgentFiltersBase64({ ...agentFilters, search: agentSearch || undefined });
  const isAnyAgentFilterApplied = Object.keys(agentFilters).length > 0;

  // Pushed into the URL (shallow, no full navigation) whenever filters/search change, so the
  // current agent search is shareable and survives a reload. Builds the `as` string explicitly
  // (same pattern PropertyList.jsx uses) rather than relying on Next's automatic pathname+query
  // interpolation for the [slug] dynamic segment, which doesn't reliably pick up a same-page
  // query-only change here.
  const syncAgentFiltersToUrl = (nextBase64) => {
    const nextQuery = { ...router.query };
    if (nextBase64) {
      nextQuery.filters = nextBase64;
    } else {
      delete nextQuery.filters;
    }
    router.replace(
      { pathname: router.pathname, query: nextQuery },
      `${router.asPath.split("?")[0]}?${new URLSearchParams(nextQuery).toString()}`,
      { shallow: true },
    );
  };

  const handleAgentFilterApply = (filters) => {
    setAgentFilters(filters);
    syncAgentFiltersToUrl(generateAgentFiltersBase64({ ...filters, search: agentSearch || undefined }));
  };

  // Also resets the search field itself — clearing filters means a fully clean slate.
  const handleAgentClearFilter = () => {
    setAgentFilters({});
    setAgentSearch("");
    syncAgentFiltersToUrl("");
  };

  const handleAgentSearchChange = (value) => {
    setAgentSearch(value);
    syncAgentFiltersToUrl(generateAgentFiltersBase64({ ...agentFilters, search: value || undefined }));
  };

  const isUserLoggedIn = hasMounted ? liveIsUserLoggedIn : Boolean(ssrListingsContext?.isUserLoggedIn);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted && articleCatId) setCategoryId(articleCatId);
  }, [hasMounted, articleCatId]);

  const latitude = router?.query?.latitude || "";
  const longitude = router?.query?.longitude || "";
  const radius = router?.query?.radius || "";

  // Persisted Redux read that ends up in a link href (HomeNewSectionOne builds buttonLink from it), so it must stay false until mount or a returning visitor's restored value diverges from the server's. See the hook.
  const passLocationFilter = useSSRSafeIsLocationBasedHomepageData();

  // Resolved to "categories" for both no-slug and any unrecognized slug, matching the original fallback behavior.
  const resolvedSlug = ["categories", "agents", "articles"].includes(slug) ? slug : "categories";

  // URL wins over local/Redux state — same source of truth SSR's getServerSideProps reads, so a hard reload or a shared link renders server-filtered instead of flashing unfiltered then refetching client-side.
  const effectiveCategoryId = router?.query?.category_id ?? categoryId;

  const pageOneParams =
    resolvedSlug === "categories"
      ? { limit: limit?.toString(), offset: "0", passHasProperty: false, latitude: latitude?.toString(), longitude: longitude?.toString(), radius: radius?.toString() }
      : resolvedSlug === "agents"
      ? { limit: limit?.toString(), offset: "0", filters: agentFiltersBase64 }
      : { limit: limit?.toString(), offset: "0", category_id: effectiveCategoryId?.toString() };

  const pageOneQueryDef =
    resolvedSlug === "agents" ? agentsListQueryDef(pageOneParams, { activeLanguage: language, activeCountryId: queryCountryId, isUserLoggedIn })
    : resolvedSlug === "articles" ? articlesListQueryDef(pageOneParams, { activeLanguage: language, activeCountryId: queryCountryId })
    : categoriesListQueryDef(pageOneParams, { activeLanguage: language, activeCountryId: queryCountryId });

  // For "agents", isUserLoggedIn is part of the queryKey and flips false -> true right after
  // mount once redux-persist rehydrates — firing before that would immediately be followed by
  // a second, key-mismatched fetch. Deferring until hasMounted means only one request ever
  // fires, already with the correct value (a cached SSR dehydration still shows instantly).
  const listQuery = useQuery({
    ...pageOneQueryDef,
    enabled: resolvedSlug !== "agents" || hasMounted,
  });

  // Seeded directly from listQuery.data (lazy initializer, runs on first render) rather than only via an effect — effects never run during SSR, so gating these behind one meant SSR-rendered HTML always showed the empty/initial state regardless of the SSR prefetch (same fix already applied to PropertyList.jsx/Search.jsx).
  const [categories, setCategories] = useState(() => resolvedSlug === "categories" ? (listQuery.data?.data || []) : []);
  const [verifiedUsers, setVerifiedUsers] = useState(() => resolvedSlug === "agents" ? (listQuery.data?.data || []) : []);
  const [articles, setArticles] = useState(() => resolvedSlug === "articles" ? (listQuery.data?.data || []) : []);
  // Sidebar category counts are independent of the selected category_id — seeded once and only ever replaced by a fresh non-empty list, so selecting a category (which changes listQuery's key) never blanks or re-skeletons the sidebar.
  const [articleCategoriesForFilter, setArticleCategoriesForFilter] = useState(
    () => resolvedSlug === "articles" ? (listQuery.data?.categories || []) : [],
  );
  // Fetched once, period — a category reselect refetches articles (and the response still carries a categories array), but the sidebar must ignore it after the initial load.
  const articleCategoriesSeededRef = useRef(
    resolvedSlug === "articles" && !!listQuery.data?.categories?.length,
  );
  const [itemCount, setItemCount] = useState(() => resolvedSlug === "articles" ? (listQuery.data?.data?.length || 0) : 0);
  const [totalItems, setTotalItems] = useState(() => resolvedSlug === "articles" ? (listQuery.data?.data?.length || 0) : 0);
  const [hasMore, setHasMore] = useState(() => {
    const data = listQuery.data;
    if (!data) return true;
    if (!data.data || data.data.length === 0) return false;
    // `total` >= `limit` only checks "is there a full page's worth overall" — true forever
    // once the list is at least one page long, even after page 1 already has everything.
    // What actually matters is whether page 1 covers the full total.
    return countPaginatedRows(data.data) < data.total;
  });

  // Generic API fetcher utility — used by handleLoadMore only now; page 1 is owned by listQuery above (react-query, SSR-prefetchable).
  const fetchAPI = async ({
    apiFunction, // The API function to call
    params = {}, // Parameters to pass to the API function
    onSuccess, // Success callback function
    onError, // Error callback function
    onFinally, // Optional finally callback
  }) => {
    try {
      const response = await apiFunction(params);

      if (onSuccess && typeof onSuccess === "function") {
        onSuccess(response);
      }

      return response;
    } catch (error) {
      if (onError && typeof onError === "function") {
        onError(error);
      } else {
        console.error("API Error:", error);
      }

      throw error;
    } finally {
      if (onFinally && typeof onFinally === "function") {
        onFinally();
      }
    }
  };

  // Define mapping of slug to API functions and state setters
  const apiConfig = {
    categories: {
      apiFn: getCategoriesApi,
      stateSetter: setCategories,
      params: (offset, limit) => ({
        limit: limit?.toString(),
        offset: offset?.toString(),
        passHasProperty: false,
        latitude: latitude?.toString(),
        longitude: longitude?.toString(),
        radius: radius?.toString(),
      }),
    },
    agents: {
      apiFn: getAllAgentsApi,
      stateSetter: setVerifiedUsers,
      params: (offset, limit) => ({
        limit: limit?.toString(),
        offset: offset?.toString(),
        filters: agentFiltersBase64,
      }),
    },
    articles: {
      apiFn: getArticlesApi,
      stateSetter: setArticles,
      params: (offset, limit, category_id) => ({
        limit: limit?.toString(),
        offset: offset?.toString(),
        category_id: category_id?.toString(),
      }),
    },
  };

  // Resyncs local state whenever the page-1 query's data changes post-mount — a genuine slug/location/category change (new queryKey) or a client-side refetch.
  useEffect(() => {
    const data = listQuery.data;
    if (!data || data?.error) return;

    const config = apiConfig[resolvedSlug];

    // Clear stale data from a previously-viewed slug.
    if (resolvedSlug !== "categories") setCategories([]);
    if (resolvedSlug !== "agents") setVerifiedUsers([]);
    if (resolvedSlug !== "articles") setArticles([]);

    if (!data.data || data.data.length === 0) {
      setHasMore(false);
      config.stateSetter([]);
      if (resolvedSlug === "articles") {
        setItemCount(0);
        setTotalItems(0);
      }
    } else {
      config.stateSetter(data.data);
      if (resolvedSlug === "articles") {
        setItemCount(data.data.length);
        setTotalItems(data.data.length);
      }
      setHasMore(countPaginatedRows(data.data) < data.total);
    }
    setOffset(0);
  }, [listQuery.data]);

  // Kept separate from the resync effect above and fires at most once: a category reselect must never touch the sidebar, only the initial load (fresh on every hard reload since the ref resets with the component) may seed it.
  useEffect(() => {
    if (resolvedSlug === "articles" && !articleCategoriesSeededRef.current && listQuery.data?.categories?.length) {
      setArticleCategoriesForFilter(listQuery.data.categories);
      articleCategoriesSeededRef.current = true;
    }
  }, [listQuery.data?.categories, resolvedSlug]);

  const handleLoadMore = () => {
    if (loading || !hasMore) return;
    const newOffset = offset + limit;
    setLoading(true);

    const config = apiConfig[resolvedSlug];

    fetchAPI({
      apiFunction: config.apiFn,
      params: config.params(newOffset, limit, categoryId),
      onSuccess: (res) => {
        if (!res?.data || res?.data.length === 0) {
          setHasMore(false);
          return;
        }

        if (resolvedSlug === "agents") {
          config.stateSetter((prev) => {
            const newAgents = res.data.filter(
              (newAgent) =>
                !prev.some(
                  (existingAgent) => existingAgent.id === newAgent.id,
                ),
            );
            return [...prev, ...newAgents];
          });
        } else {
          config.stateSetter((prev) => [...prev, ...res.data]);
          if (resolvedSlug === "articles") {
            setItemCount((prev) => prev + res.data.length);
          }
        }

        setOffset(newOffset);
        // Use the actual count returned, not an assumed full `limit` — the last page can come
        // back shorter than `limit`, and assuming a full page there would keep hasMore true
        // forever (same bug this whole calc had: "loadedValues" never actually reflecting what's loaded).
        const loadedValues = newOffset + res.data.length;
        setHasMore(res.total > loadedValues);
      },
      onError: (err) => {
        console.error(err);
        setHasMore(false);
      },
      onFinally: () => {
        setLoading(false);
      },
    });
  };

  // keepPreviousData keeps isLoading false during a category reselect (that's the point — sidebar stays put), so drive the article-list loading state off isFetching instead.
  const isArticlesRefetching = resolvedSlug === "articles" && listQuery.isFetching && !listQuery.isLoading;

  // `total` from agent-list excludes the prepended admin row, so add it back for the "showing X of Y" label to match the rendered card count.
  const agentsTotalCount =
    (listQuery.data?.total ?? verifiedUsers.length) +
    (verifiedUsers.length - countPaginatedRows(verifiedUsers));

  const allListings = [
    { name: "All Categories", data: categories },
    { name: "All Agents", data: verifiedUsers },
    { name: "All Articles", data: articles },
  ];

  // Render skeletons during loading states
  const renderSkeletons = () => {
    if (slug === "articles") {
      return (
        <div className="grid grid-cols-12 gap-4">
          <div className="cols-span-12 space-y-10 md:col-span-9">
            <div className="flex flex-col gap-4">
              {Array(limit)
                .fill(0)
                .map((_, index) => (
                  <ArticleHorizontalCardSkeleton
                    key={`article-horizontal-skeleton-${index}`}
                  />
                ))}
            </div>
          </div>
          <div className="col-span-12 md:col-span-3">
            <ArticleCategoryFilterSkeleton />
          </div>
        </div>
      );
    }
    if (slug === "agents") {
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array(limit)
            .fill(0)
            .map((_, index) => (
              <AgentVerticleCardSkeleton key={`agent-skeleton-${index}`} />
            ))}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {Array(limit)
          .fill(0)
          .map((_, index) => (
            <CategoryHorizontalCardSkeleton
              key={`category-skeleton-${index}`}
            />
          ))}
      </div>
    );
  };

  // Render only card skeletons for load more functionality
  const renderCardSkeletons = () => {
    if (slug === "articles") {
      return (
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-9">
            {Array(limit)
              .fill(0)
              .map((_, index) => (
                <ArticleHorizontalCardSkeleton
                  key={`article-horizontal-loadmore-skeleton-${index}`}
                />
              ))}
          </div>
        </div>
      );
    }
    if (slug === "agents") {
      return (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array(limit)
            .fill(0)
            .map((_, index) => (
              <AgentVerticleCardSkeleton
                key={`agent-loadmore-skeleton-${index}`}
              />
            ))}
        </div>
      );
    }

    // Default case (categories)
    return (
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {Array(limit)
          .fill(0)
          .map((_, index) => (
            <CategoryHorizontalCardSkeleton
              key={`category-loadmore-skeleton-${index}`}
            />
          ))}
      </div>
    );
  };

  // Changing categoryId changes pageOneParams (for the "articles" slug), which changes listQuery's queryKey — react-query refetches automatically, no manual fetch call needed here anymore.
  // Pushed into the URL (shallow, no full navigation) so it's the live source for pageOneParams above and for SSR on reload/share — Redux stays only as the ArticleDetails "remembered last category" fallback.
  const handleCategorySelect = (category_id) => {
    setCategoryId(category_id);
    dispatch(setArticleCategoryId({ data: category_id }));

    const nextQuery = { ...router.query };
    if (category_id) {
      nextQuery.category_id = category_id;
    } else {
      delete nextQuery.category_id;
    }
    router.push(
      { pathname: router.pathname, query: nextQuery },
      undefined,
      { shallow: true },
    );
  };

  const breadCrumbItems = [
    // ...(slug === "articles" ? [{ href: "", label: t("pages") }] : []),
    { href: slug, label: t(slug) },
  ];


  useEffect(() => {
    const { latitude: _lat, longitude: _lng, radius: _radius, ...restQuery } = router.query;

    if (location?.latitude && location?.longitude && location?.isLocationSet) {
      const newQuery = {
        ...restQuery,
        latitude: location.latitude,
        longitude: location.longitude,
      };
      // Only a real radius belongs in the URL — an empty/falsy one used to always get added
      // as a bare "&radius=".
      if (location.radius) {
        newQuery.radius = location.radius;
      }

      router.push(
        {
          pathname: router.pathname,
          query: newQuery,
        },
        undefined,
        { shallow: true }
      );
    } else if (
      location?.isLocationCleared &&
      (router.query.latitude || router.query.longitude || router.query.radius)
    ) {
      // Clearing the location in Redux never removed the stale latitude/longitude/radius
      // still sitting in the URL — this branch did nothing for that case before.
      router.push(
        {
          pathname: router.pathname,
          query: restQuery,
        },
        undefined,
        { shallow: true }
      );
    }
  }, [
    location?.latitude,
    location?.longitude,
    location?.radius,
    location?.isLocationSet,
    location?.isLocationCleared,
  ]);

  const safeSlug = resolvedSlug || slug || "";
  const capitalizedSlug = safeSlug ? `${safeSlug.charAt(0).toUpperCase()}${safeSlug.slice(1)}` : "";
  const breadcrumbTitle =
    safeSlug === "agents"
      ? t("allAgents")
      : capitalizedSlug
        ? t(`all${capitalizedSlug}`)
        : t("all");

  return (
    <div>
      <NewBreadcrumb
        title={breadcrumbTitle}
        items={breadCrumbItems}
      />
      <section
        id="all-categories"
        className="bg-background"
      >
        <div className="container mx-auto px-4 py-10">
          {/* <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4'> */}
          {listQuery.isLoading
            ? renderSkeletons()
            : allListings.map((item, index) => {
              if (item.name === "All Categories" && slug === "categories") {
                return (
                  <>
                    {item?.data?.length === 0 && (
                      <div className="flex w-full flex-col items-center justify-center">
                        <NoDataFound />
                      </div>
                    )}
                    <div
                      className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                      key={`listing-${index}`}
                    >
                      {item?.data?.length > 0 && item?.data.map((data) => (
                        <CategoryCard
                          key={`category-${data?.id}`}
                          category={data}
                          passLocationFilter={passLocationFilter}
                        />
                      ))}
                    </div>
                  </>
                );
              } else if (item.name === "All Agents" && slug === "agents") {
                return (
                  <>
                    <AgentsListToolbar
                      itemCount={item?.data?.length || 0}
                      totalItems={agentsTotalCount}
                      viewType={effectiveAgentsViewType}
                      setViewType={setAgentsViewType}
                      onSearchChange={handleAgentSearchChange}
                      initialSearch={agentSearch}
                      onFilterClick={() => setIsAgentFilterSheetOpen(true)}
                      isAnyFilterApplied={isAnyAgentFilterApplied}
                      isMobile={isMobile}
                    />
                    {item?.data?.length === 0 &&
                      (
                        <div className="flex w-full flex-col items-center justify-center">
                          <NoDataFound />
                        </div>
                      )}
                    <div
                      className={
                        effectiveAgentsViewType === "list"
                          ? "grid grid-cols-1 gap-4 lg:grid-cols-2"
                          : `grid grid-cols-1 gap-4 ${isMobile ? "place-items-center" : ""} sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`
                      }
                      key={`listing-${index}`}
                    >
                      {item?.data?.map((data) => (
                        <AgentProfileCard agent={data} variant={effectiveAgentsViewType} key={data?.id} />
                      ))}
                    </div>
                  </>
                );
              } else if (
                item.name === "All Articles" &&
                slug === "articles"
              ) {
                return (
                  <div
                    className="grid grid-cols-12 gap-4"
                    key={`listing-${index}`}
                  >
                    <div className={`col-span-12 space-y-10  md:col-span-8 lg:col-span-9`}>
                      {isArticlesRefetching ? (
                        Array(limit)
                          .fill(0)
                          .map((_, i) => (
                            <ArticleHorizontalCardSkeleton
                              key={`article-refetch-skeleton-${i}`}
                            />
                          ))
                      ) : (
                        <>
                          {item?.data?.length === 0 && (
                            <NoDataFound
                              title={t("noArticlesFound")}
                              description={t("noArticlesFoundMessage")}
                            />
                          )}
                          {item?.data?.length > 0 && item?.data?.map((data) => (
                            <ArticleHorizontalCard
                              data={data}
                              key={`article-${data?.id}`}
                            />
                          ))}
                        </>
                      )}
                    </div>
                    <div className="col-span-12 md:col-span-4 lg:col-span-3">
                      <ArticleCategoryFilter
                        categories={articleCategoriesForFilter}
                        onCategorySelect={handleCategorySelect}
                        selectedCategory={effectiveCategoryId}
                      />
                    </div>

                  </div>
                );
              } else {
                return null;
              }
            })}

          {!listQuery.isLoading && allListings.length === 0 && (
            <NoDataFound
            />
          )}

          {/* Show skeletons at the bottom when loading more */}
          {loading && renderCardSkeletons()}
        </div>
        {hasMore && !listQuery.isLoading && (
          <div className="flex items-center justify-center pb-10">
            <button
              className="rounded-xl border border-border bg-card text-foreground px-6 py-3 text-sm font-semibold capitalize shadow-soft-xs transition-all duration-200 hover:border-transparent hover:primaryBg hover:text-white hover:shadow-soft-md disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={handleLoadMore}
              disabled={loading}
            >
              {loading ? t("loading") : `${t("loadMore")} ${t(slug)}`}
            </button>
          </div>
        )}
      </section>

      {resolvedSlug === "agents" && (
        <Sheet open={isAgentFilterSheetOpen} onOpenChange={setIsAgentFilterSheetOpen}>
          <SheetContent
            side={isRtl ? "left" : "right"}
            className="flex h-full w-full flex-col place-content-center !p-0 [&>button]:hidden"
          >
            <div className="overflow-y-auto no-scrollbar h-full p-2">
              <AgentSideFilter
                currentFilters={agentFilters}
                isMobileSheet={isAgentFilterSheetOpen}
                setIsFilterSheetOpen={setIsAgentFilterSheetOpen}
                onFilterApply={handleAgentFilterApply}
                handleClearFilter={handleAgentClearFilter}
              />
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
};

export default AllListings;
