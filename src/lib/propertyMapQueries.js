import { getPropertyOnMapApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

// apiParams matches PropertiesOnMap.jsx's own shape exactly: a single base64-encoded `filters` blob (the same one the URL carries), produced by generateBase64FilterUrl — no separate per-field params, no pagination params; the entire matching result set is fetched in one shot and paginated client-side.
export const propertyOnMapQueryDef = (apiParams, { activeLanguage, activeCountryId = "" } = {}, client) => ({
  queryKey: ["propertyOnMap", JSON.stringify(apiParams), activeLanguage, activeCountryId],
  queryFn: async () => {
    const res = await getPropertyOnMapApi(apiParams, client);
    return res;
  },
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});
