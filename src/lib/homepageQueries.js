import * as api from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

export const homepageSectionsQueryDef = ({ activeLanguage, activeCountryId = "" }, client) => ({
  queryKey: ["homepageSections", activeLanguage, activeCountryId],
  queryFn: async () => {
    const response = await api.getHomepageSectionsApi({}, client);
    return response?.data ?? response ?? {};
  },
  ...commonOptions,
});

export const homepagePropertySectionsQueryDef = ({
  homepageLocationParams,
  isUserLoggedIn,
  activeLanguage,
  activeCountryId = "",
  onLocationAlert,
}, client) => ({
  queryKey: [
    "homepagePropertySections",
    homepageLocationParams.latitude || "",
    homepageLocationParams.longitude || "",
    homepageLocationParams.radius || "",
    isUserLoggedIn,
    activeLanguage,
    activeCountryId,
  ],
  queryFn: async () => {
    const response = await api.getHomepagePropertiesSectionApi(homepageLocationParams, client);
    if (onLocationAlert) onLocationAlert(response);
    return response?.data || {};
  },
  ...commonOptions,
});

export const homepageProjectSectionsQueryDef = ({ homepageLocationParams, activeLanguage, activeCountryId = "" }, client) => ({
  queryKey: [
    "homepageProjectSections",
    homepageLocationParams.latitude || "",
    homepageLocationParams.longitude || "",
    homepageLocationParams.radius || "",
    activeLanguage,
    activeCountryId,
  ],
  queryFn: async () => {
    const response = await api.getHomepageProjectsSectionApi(homepageLocationParams, client);
    return response?.data || {};
  },
  ...commonOptions,
});

export const homepageOtherSectionsQueryDef = ({
  homepageLocationParams,
  isUserLoggedIn,
  activeLanguage,
  activeCountryId = "",
}, client) => ({
  queryKey: [
    "homepageOtherSections",
    homepageLocationParams.latitude || "",
    homepageLocationParams.longitude || "",
    homepageLocationParams.radius || "",
    isUserLoggedIn,
    activeLanguage,
    activeCountryId,
  ],
  queryFn: async () => {
    const response = await api.getHomepageOtherSectionsApi(homepageLocationParams, client);
    return response?.data || {};
  },
  ...commonOptions,
});

// queryFn ignores homepageLocationParams (always fetches the same unfiltered map data), so it's deliberately left out of the queryKey — including it caused a wasted duplicate fetch every time geolocation resolved client-side.
export const homePageMapQueryDef = ({ activeLanguage, activeCountryId = "" }, client) => ({
  queryKey: ["homePageMap", activeLanguage, activeCountryId],
  queryFn: async () => {
    const response = await api.getHomepagePropertiesOnMapSectionApi({}, client);
    return response?.data?.data ?? [];
  },
  ...commonOptions,
});

export const homePageCitiesQueryDef = ({ activeLanguage, activeCountryId = "" }, client) => ({
  queryKey: ["homePageCities", activeLanguage, activeCountryId],
  queryFn: async () => {
    const response = await api.getHomepagePropertyByCitiesSectionApi(client);
    return {
      data: response?.data?.data,
      with_image: response?.data?.with_image,
    } ?? [];
  },
  ...commonOptions,
});

export const homeAdBannersQueryDef = ({ activeCountryId = "" } = {}, client) => ({
  queryKey: ["homeAdBanners", activeCountryId],
  queryFn: async () => {
    const response = await api.getAdBannerApi({ page: "homepage", platform: "web" }, client);
    return response?.data || [];
  },
  ...commonOptions,
});

// Provides pre-resolved SSR context (location, auth, country) to Home.jsx so its initial queryKeys match getServerSideProps exactly, eliminating SSR cache misses and hydration mismatches.
export const ssrHomepageContextQueryDef = (initialData = null) => ({
  queryKey: ["ssrHomepageContext"],
  queryFn: async () => initialData || {
    homepageLocationParams: {},
    isUserLoggedIn: false,
    activeCountryId: "",
  },
  staleTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});

