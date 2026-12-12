import * as api from "@/api/apiRoutes";
import { getLanguageDataCached } from "@/lib/languageDataCache";
import { getWebSettingsCached } from "@/lib/webSettingsCache";

// Shared react-query defs for every page; queryKey is fixed (no dynamic segments) so any page's GSSP can prefetch it and any component can read it back via useResolvedLocale() with no prop drilling.
export const resolvedLocaleQueryDef = (lang) => ({
  queryKey: ["resolvedLocale"],
  queryFn: async () => lang,
  staleTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

// Same pattern as resolvedLocaleQueryDef, for the country_id cookie — keeps listing queryKeys stable across redux-persist's rehydrate.
export const resolvedCountryIdQueryDef = (countryId) => ({
  queryKey: ["resolvedCountryId"],
  queryFn: async () => countryId || null,
  staleTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

// Raw web settings data only (no DOM side effects/Redux dispatch); shared by the SSR prefetch and Layout.jsx's useQuery so it's not refetched on client mount — side effects live in a useEffect in Layout.jsx keyed on this data. queryFn goes through webSettingsCache.js so it never double-fetches WEB_SETTINGS even if fetchDefaultLocale() already fetched it this request.
export const webSettingsQueryDef = () => ({
  queryKey: ["webSettings"],
  queryFn: () => getWebSettingsCached(),
  staleTime: 60_000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

// Language file + rtl flag for a given locale, keyed by locale code so a page's GSSP can prefetch the resolved locale and Layout.jsx's language-loading effect reuses it instead of duplicating the request.
export const languageDataQueryDef = (localeCode) => ({
  queryKey: ["languageData", localeCode],
  queryFn: () => getLanguageDataCached(localeCode),
  enabled: !!localeCode,
  staleTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

// Custom (admin-created) pages for header/footer nav; shares Header.jsx's existing queryKey so there's one cache entry. Footer.jsx previously read this via redux-persist'd cacheData.customPages, which caused a hydration mismatch (server never persisted, client could have a stale value) — reading the query directly avoids that since it's never SSR-prefetched and starts undefined on both sides.
export const customPagesQueryDef = (lang, client) => ({
  queryKey: ["customPages", lang],
  queryFn: async () => {
    const response = await api.getCustomPagesApi({ limit: "10", offset: "0" }, client);
    return response.data;
  },
  enabled: !!lang,
  staleTime: 10 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

// Categories for the filter sidebar's first page only (offset 0; "load more" stays an imperative per-instance fetch). PropertySideFilter/ProjectSideFilter mount twice per page (mobile + desktop) and previously double-fetched via independent useEffects; both now share this queryKey so react-query dedupes them. Takes a plain locale string + optional server client (matching languageDataQueryDef/propertyOnMapQueryDef) so GSSP can prefetch with the same key useActiveLocale() reads back — refetchOnMount: false is safe since a hard refresh re-runs GSSP and re-dehydrates fresh data anyway.
export const categoriesFilterQueryDef = (limit, localeCode, client) => ({
  queryKey: ["categoriesFilter", limit, localeCode],
  queryFn: async () => api.getCategoriesApi({ limit, offset: 0 }, client),
  staleTime: 5 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

// Amenities/nearby-places data for the property filter sidebar — same double-fetch issue as categoriesFilterQueryDef above (PropertySideFilter mounts twice per page); both call sites share this queryKey so react-query dedupes the request.
export const advancedFilterDataQueryDef = (localeCode, client) => ({
  queryKey: ["advancedFilterData", localeCode],
  queryFn: async () => api.getAdvancedFilterDataApi(client),
  staleTime: 5 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

// Country list for the header/footer country switcher.
export const countriesQueryDef = () => ({
  queryKey: ["countries"],
  queryFn: async () => {
    const response = await api.getCountries();
    return response?.data || [];
  },
  staleTime: 10 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});
