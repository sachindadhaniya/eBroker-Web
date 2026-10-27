import { getAllProjectsApi } from "@/api/apiRoutes";
import { buildProjectFilters } from "@/utils/helperFunction";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// filters: ProjectListing.jsx's internal filters object (keywords, category_id, city, state, country, posted_since, promoted, is_premium, most_viewed, most_liked, project_type). options: {latitude, longitude, radius, limit, offset}. buildProjectFilters is the same pure function both SSR prefetch and the client call use, so the resulting encodedFilters — and thus this queryKey — matches on both sides, like propertyListQueryDef's JSON.stringify key does for buildPropertyApiParams.
// activeCountryId isn't part of apiParams (country-scoping goes through the X-Country-Id header, not a body param), so it must be threaded into the queryKey explicitly — otherwise switching the active country with unchanged filters keeps the same cache key and never refetches (same reasoning as propertyListQueryDef above).
export const projectListingQueryDef = (filters, options, activeCountryId, activeLanguage, client) => {
  const { limit, offset, latitude, longitude, radius, slugFlags } = options;
  const { encodedFilters } = buildProjectFilters(filters, { latitude, longitude, radius, slugFlags });
  const apiParams = { limit: String(limit), offset: String(offset) };
  if (encodedFilters) apiParams.filters = encodedFilters;

  return {
    queryKey: ["projectListing", JSON.stringify(apiParams), activeCountryId || null, activeLanguage],
    queryFn: async () => {
      const res = await getAllProjectsApi(apiParams, client);
      return res;
    },
    ...commonOptions,
  };
};
