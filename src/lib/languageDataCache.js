import axios from "axios";
import * as api from "@/api/apiRoutes";
import * as apiEndpoints from "@/api/apiEndpoints";

// Server-only in-memory cache for language file data, keyed by locale code. Guarded by `typeof window` so this module is safe to import from files also bundled client-side (e.g. siteQueries.js) — client callers always bypass the cache and hit the API directly, exactly as before.
// CACHE_TTL_MINUTES is shared with webSettingsCache.js so both server-only caches expire on the same schedule and are configured from one place.
const TTL_MS = (parseInt(process.env.CACHE_TTL_MINUTES, 10) || 1) * 60 * 1000;

// Pages and API routes are separate compilation units in Next.js's Pages Router — each gets its own instance of this module, so module-scoped state is NOT shared between the page reading the cache and the API route invalidating it. globalThis is the one thing every compilation unit shares, so the cache lives there.
const GLOBAL_KEY = `__${process.env.NEXT_PUBLIC_APPLICATION_NAME}_languageDataCacheStore`;
globalThis[GLOBAL_KEY] ??= {
  cache: new Map(), // localeCode -> { data, expiresAt }
  inFlight: new Map(), // localeCode -> Promise, de-dupes concurrent misses
};
const { cache, inFlight } = globalThis[GLOBAL_KEY];

// Dedicated instance, deliberately separate from the shared api client in axiosMiddleware.js: get_languages is public, so it needs none of that client's auth/locale/role headers or its 401 handling (Swal/Router calls that only make sense in a browser, not mid-SSR-render on the server).
const languageApi = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}`,
});

const fetchLanguageDataFromServer = async (localeCode, signal) => {
  const { data } = await languageApi.get(apiEndpoints.GET_LANGUAGES, {
    signal,
    params: { language_code: localeCode, web_language_file: 1 },
  });
  return data?.data ?? null;
};

const fetchLanguageDataFromClient = async (localeCode) => {
  const response = await api.getLanguageData({
    language_code: localeCode,
    web_language_file: 1,
  });
  return response?.data ?? null;
};

// Toggle with LANGUAGE_CACHE_DEBUG=true (Vercel or local) to trace cache hit/miss/dedupe/expiry decisions. Off by default to avoid noisy logs in production.
const DEBUG = process.env.LANGUAGE_CACHE_DEBUG === "true";
const log = (...args) => {
  if (DEBUG) console.log("[languageDataCache]", new Date().toISOString(), ...args);
};

export const getLanguageDataCached = async (localeCode, signal) => {
  if (typeof window !== "undefined") {
    log("client-side call, bypassing cache", { localeCode });
    return fetchLanguageDataFromClient(localeCode);
  }

  const cached = cache.get(localeCode);
  if (cached) {
    if (cached.expiresAt > Date.now()) {
      log("HIT", { localeCode, msRemaining: cached.expiresAt - Date.now() });
      return cached.data;
    }
    log("EXPIRED", { localeCode, expiredMsAgo: Date.now() - cached.expiresAt });
  }

  // A request-local deadline must neither inherit nor cancel another page's fetch.
  if (!signal && inFlight.has(localeCode)) {
    log("DEDUPE (joining in-flight request)", { localeCode });
    return inFlight.get(localeCode);
  }

  log("MISS (fetching from server)", { localeCode });
  const startedAt = Date.now();
  const promise = fetchLanguageDataFromServer(localeCode, signal)
    .then((data) => {
      const safeData = data ?? null;
      cache.set(localeCode, { data: safeData, expiresAt: Date.now() + TTL_MS });
      log("POPULATED", { localeCode, durationMs: Date.now() - startedAt, ttlMs: TTL_MS });
      return safeData;
    })
    .catch((error) => {
      log("FETCH ERROR", { localeCode, message: error?.message });
      throw error;
    })
    .finally(() => {
      if (!signal) inFlight.delete(localeCode);
    });

  if (!signal) inFlight.set(localeCode, promise);
  return promise;
};

// localeCode omitted clears every cached locale.
export const invalidateLanguageDataCache = (localeCode) => {
  if (localeCode) {
    log("INVALIDATE (single locale)", { localeCode });
    cache.delete(localeCode);
  } else {
    log("INVALIDATE (all locales)", { previousSize: cache.size });
    cache.clear();
  }
};
