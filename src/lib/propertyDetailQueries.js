import { getPropertyDetails, getAdBannerApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// Response shape: { data: [propertyRecord], similar_properties: [...] } — matches api.getPropertyDetails({ slug_id }) exactly (src/api/apiRoutes.js:45-49). No `with_seo` param: that variant is only used by the page's separate fetchDataFromSeo() call for meta tags and isn't reproducible here (getPropertyDetails doesn't accept with_seo), so the two stay distinct requests, matching every other migrated page's SEO/content split.
export const propertyDetailQueryDef = (slug, activeLanguage, client) => ({
  queryKey: ["propertyDetail", slug, activeLanguage],
  queryFn: async () => {
    const res = await getPropertyDetails({ slug_id: slug }, client);
    return res;
  },
  enabled: !!slug,
  ...commonOptions,
});

export const propertyDetailAdBannersQueryDef = ({ activeCountryId } = {}, client) => ({
  queryKey: ["propertyDetailAdBanners", activeCountryId || null],
  queryFn: async () => {
    const res = await getAdBannerApi({ page: "property_detail", platform: "web" }, client);
    return res?.data || [];
  },
  staleTime: 0,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
});
