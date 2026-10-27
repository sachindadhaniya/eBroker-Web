import { getProjectDetailsApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// Response shape: { data: projectRecord, similar_projects: [...] } — matches getProjectDetailsApi({ slug_id, get_similar: "1" }) exactly (src/api/apiRoutes.js:543-553). Note projectDetails is the record itself (response.data), NOT an array like the property-detail response.
export const projectDetailQueryDef = (slug, activeLanguage, client) => ({
  queryKey: ["projectDetail", slug, activeLanguage],
  queryFn: async () => {
    const res = await getProjectDetailsApi({ slug_id: slug, get_similar: "1" }, client);
    return res;
  },
  enabled: !!slug,
  ...commonOptions,
});
