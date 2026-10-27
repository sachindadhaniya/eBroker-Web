import { getStoriesApi } from "@/api/apiRoutes";

/**
 * React Query definition for fetching stories.
 * @param {Object} params
 * @param {string} [params.category_id=""]
 * @param {number} [params.limit=20]
 * @param {boolean} [params.isUserLoggedIn=false]
 * @param {Object} [client] Optional custom API client (for SSR)
 */
export const storiesQueryDef = (
<<<<<<< HEAD
  { category_id = "", limit = 20, isUserLoggedIn = false } = {},
  client
) => ({
  queryKey: ["stories", category_id || "", limit || 20, !!isUserLoggedIn],
=======
  { category_id = "", limit = 20, isUserLoggedIn = false, activeCountryId = "" } = {},
  client
) => ({
  queryKey: ["stories", category_id || "", limit || 20, !!isUserLoggedIn, activeCountryId || ""],
>>>>>>> stage/pre-merge-working-tree
  queryFn: async () => {
    return getStoriesApi({ limit: limit || 20, category_id: category_id || "" }, client);
  },
});
