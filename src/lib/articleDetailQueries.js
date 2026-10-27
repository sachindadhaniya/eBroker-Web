import { getArticlesApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// Response shape: { data: [articleRecord], similar_articles: [...] } — matches getArticlesApi({ slug_id }) exactly (src/api/apiRoutes.js:414-433). Distinct from src/lib/allListingsQueries.js's articlesListQueryDef, the /all/articles LISTING query ({limit, offset, category_id} params, queryKey "allListingsArticles") — this one is a single-record fetch keyed by slug, same relationship as propertyDetailQueryDef vs propertyListQueryDef.
export const articleDetailQueryDef = (slug, lang, client) => ({
  queryKey: ["articleDetail", slug, lang],
  queryFn: async () => {
    const res = await getArticlesApi({ slug_id: slug }, client);
    return res;
  },
  enabled: !!slug,
  ...commonOptions,
  staleTime: 0,
});
