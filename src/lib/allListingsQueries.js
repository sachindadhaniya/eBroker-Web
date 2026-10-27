import { getCategoriesApi, getAllAgentsApi, getArticlesApi } from "@/api/apiRoutes";
import { keepPreviousData } from "@tanstack/react-query";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// params: {limit, offset, passHasProperty, latitude, longitude, radius} — matches AllListings.jsx's "categories" apiConfig params exactly (all pre-stringified by the caller).
export const categoriesListQueryDef = (params, { activeLanguage, activeCountryId } = {}, client) => ({
  queryKey: ["allListingsCategories", JSON.stringify(params), activeLanguage, activeCountryId || null],
  queryFn: async () => {
    const res = await getCategoriesApi(params, client);
    return res;
  },
  ...commonOptions,
});

// params: {limit, offset}
// Pre-resolved SSR auth context so the client's first-render isUserLoggedIn matches what
// getServerSideProps used to build agentsListQueryDef's key exactly — otherwise
// useAuthStatus() reads Redux before redux-persist rehydrates (always false on first paint),
// the key mismatches the dehydrated one, and react-query fires an extra *unauthenticated*
// client refetch that overwrites the correct SSR data (is_following flips back to false).
// Mirrors ssrHomepageContextQueryDef in homepageQueries.js.
export const ssrAllListingsContextQueryDef = (initialData = null) => ({
  queryKey: ["ssrAllListingsContext"],
  queryFn: async () => initialData || { isUserLoggedIn: false },
  staleTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

export const agentsListQueryDef = (params, { activeLanguage, activeCountryId, isUserLoggedIn } = {}, client) => ({
  // isUserLoggedIn in the key mirrors homepageOtherSectionsQueryDef's pattern — if login
  // state changes (e.g. user logs in, then revisits this page within staleTime), this is
  // treated as a different cache entry so is_following reflects the current session instead
  // of a stale logged-out (or another user's) snapshot.
  queryKey: ["allListingsAgents", JSON.stringify(params), activeLanguage, activeCountryId || null, Boolean(isUserLoggedIn)],
  queryFn: async () => {
    const res = await getAllAgentsApi(params, client);
    return res;
  },
  ...commonOptions,
  // Swaps results in place while a debounced search/filter change refetches, instead of
  // dropping to the full-page skeleton every keystroke-triggered request.
  placeholderData: keepPreviousData,
});

// params: {limit, offset, category_id} — keepPreviousData so picking a category swaps the article list/count in place instead of dropping to the full-page skeleton (the sidebar categories don't change with category_id anyway).
export const articlesListQueryDef = (params, { activeLanguage, activeCountryId } = {}, client) => ({
  queryKey: ["allListingsArticles", JSON.stringify(params), activeLanguage, activeCountryId || null],
  queryFn: async () => {
    const res = await getArticlesApi(params, client);
    return res;
  },
  ...commonOptions,
  placeholderData: keepPreviousData,
});
