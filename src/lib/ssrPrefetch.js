import { QueryClient, dehydrate } from "@tanstack/react-query";

// Extra guard for a constrained SSR deployment (e.g. Vercel free-tier execution limits) —
// skips the actual per-page data prefetch (the expensive part: N backend calls per request)
// and returns an empty dehydrated state instead. Every page's own fetchSeoMeta/fetchDataFromSeo
// call runs independently alongside this in the same Promise.all and is NOT affected, so real
// server-rendered meta/SEO tags keep working; the page's client-side queries just fetch after
// mount instead of hydrating from SSR data — same fallback already used whenever a query has no
// matching dehydrated cache entry. Server-only var (no NEXT_PUBLIC_ prefix, never read client-side).
// DO NOT set SSR_META_ONLY for the client's real deployment — it must stay unset (full SSR prefetch on).
const isMetaOnlySsr = () => process.env.SSR_META_ONLY === "true";

// Caps how long SSR waits for slow backend queries so one slow endpoint never
// blocks the entire HTML response; unfinished queries fall back to client fetch.
const getSsrPrefetchTimeoutMs = () => {
  const raw = parseInt(process.env.SSR_PREFETCH_TIMEOUT_MS, 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 1500;
};

export const ssrPrefetch = async (definitions) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: parseInt(process.env.NEXT_PUBLIC_API_STALE_TIME) || 60_000,
        retry: false,
      },
    },
  });

  if (!isMetaOnlySsr()) {
    const timeoutMs = getSsrPrefetchTimeoutMs();
    let timer;
    const allPrefetches = Promise.allSettled(
      definitions.map(({ queryKey, queryFn }) =>
        queryClient.prefetchQuery({ queryKey, queryFn })
      )
    );
    const timeout = new Promise((resolve) => {
      timer = setTimeout(resolve, timeoutMs);
    });
    await Promise.race([allPrefetches, timeout]);
    clearTimeout(timer);
  }

  return dehydrate(queryClient);
};
