import { getCustomPagesApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

// Mirrors MorePages.jsx's existing inline useQuery (queryKey [slug, langCode], response.data?.[0]) verbatim — admin-created custom pages (e.g. "Careers") reached via /more-pages/[slug]/.
export const morePagesQueryDef = (slug, lang, client) => ({
  queryKey: [slug, lang],
  queryFn: async () => {
    const response = await getCustomPagesApi({ slug_id: slug }, client);
    return response.data?.[0];
  },
  enabled: !!lang,
  staleTime: STALE_TIME,
  gcTime: 0,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchOnReconnect: false,
});
