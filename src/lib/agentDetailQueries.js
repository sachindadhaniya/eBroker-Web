import { getAgentPropertiesApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// Response shape: { data: { customer_data, feature_available, premium_properties_count, properties_data? }, total } — matches AgentDetails.jsx's fetchAgentBasicData() call to getAgentPropertiesApi exactly (src/api/apiRoutes.js:1448-1468). When isAdmin is truthy the response also includes page-1 properties_data, but this def only covers the "about" (customer_data) portion — the properties/projects tabs' own fetches (fetchPropertiesData/fetchProjectsData) stay imperative and untouched, same "page 1 of primary content only" scope Phase 3 applied to load-more pagination.
export const agentDetailQueryDef = ({ slug, isAdmin, limit }, client) => ({
  queryKey: ["agentDetail", slug, isAdmin],
  queryFn: async () => {
    const res = await getAgentPropertiesApi({
      slug_id: slug,
      is_projects: "",
      is_admin: isAdmin ? "1" : "",
      limit: String(limit),
      offset: "0",
    }, client);
    return res;
  },
  enabled: !!slug,
  ...commonOptions,
});

// Page-1 projects_data, mirroring agentDetailQueryDef but is_projects: "1" — AgentDetails.jsx's projects tab had no SSR-prefetched counterpart at all.
export const agentProjectsQueryDef = ({ slug, isAdmin, limit }, client) => ({
  queryKey: ["agentDetailProjects", slug, isAdmin],
  queryFn: async () => {
    const res = await getAgentPropertiesApi({
      slug_id: slug,
      is_projects: "1",
      is_admin: isAdmin ? "1" : "",
      limit: String(limit),
      offset: "0",
    }, client);
    return res;
  },
  enabled: !!slug,
  ...commonOptions,
});
