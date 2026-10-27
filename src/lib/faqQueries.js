import { getFaqsApi } from "@/api/apiRoutes";

const STALE_TIME = 10 * 60 * 1000;

const commonOptions = {
  staleTime: STALE_TIME,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
};

// Response shape: { data: [...], total: N } — matches getFaqsApi({ limit, offset }) exactly (src/api/apiRoutes.js:374-383). Only page 1 (offset 0) is SSR-prefetched; "Load More" stays imperative in FAQsListing.jsx, same page-1-only scope Phase 3 applied to listing pagination.
export const FAQS_LIMIT = 5;

export const faqListQueryDef = ({ activeLanguage, activeCountryId } = {}, client) => ({
  queryKey: ["faqList", FAQS_LIMIT, activeLanguage, activeCountryId || null],
  queryFn: async () => {
    const res = await getFaqsApi({ limit: FAQS_LIMIT, offset: 0 }, client);
    return res;
  },
  ...commonOptions,
});
