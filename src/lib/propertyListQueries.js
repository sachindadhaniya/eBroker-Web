import { getPropertyListApi, getAdBannerApi, getCountbyCityApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// apiParams is the exact object buildPropertyApiParams() produces (src/utils/helperFunction.js); both SSR prefetch (pages/properties*) and PropertyList.jsx's client useQuery call it with equivalent inputs, so JSON.stringify(apiParams) is a stable matching cache key on both sides (same function -> identical key insertion order).
// activeCountryId isn't part of apiParams (country-scoping goes through the X-Country-Id header, not a body param), so it must be threaded into the queryKey explicitly — otherwise switching the active country with unchanged filters keeps the same cache key and never refetches.
export const propertyListQueryDef = (apiParams, activeCountryId, activeLanguage, client) => ({
  queryKey: ["propertyList", JSON.stringify(apiParams), activeCountryId || null, activeLanguage],
  queryFn: async () => {
    const res = await getPropertyListApi(apiParams, client);
    return res;
  },
  ...commonOptions,
});

export const propertyListAdBannersQueryDef = ({ activeCountryId } = {}, client) => ({
  queryKey: ["propertyListAdBanners", activeCountryId || null],
  queryFn: async () => {
    const response = await getAdBannerApi({ page: "property_listing", platform: "web" }, client);
    return response?.data ?? [];
  },
  ...commonOptions,
});

// params: {limit, offset} — used by the "properties-nearby-city" slug of pages/properties/[slug], the one listing variant backed by city counts rather than getPropertyListApi. Same activeCountryId reasoning as propertyListQueryDef above.
export const countByCityQueryDef = (params, activeCountryId, activeLanguage, client) => ({
  queryKey: ["countByCity", JSON.stringify(params), activeCountryId || null, activeLanguage],
  queryFn: async () => {
    const res = await getCountbyCityApi(params, client);
    return res;
  },
  ...commonOptions,
});
