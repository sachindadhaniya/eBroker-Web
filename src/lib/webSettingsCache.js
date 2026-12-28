import axios from "axios";
import * as api from "@/api/apiRoutes";
import * as apiEndpoints from "@/api/apiEndpoints";

// In development, keep SSR cache ultra-short (2s) so Admin Appearance changes reflect immediately on refresh.
const TTL_MS =
  process.env.NODE_ENV !== "production"
    ? 2000
    : (parseInt(process.env.CACHE_TTL_MINUTES, 10) || 1) * 60 * 1000;

// Pages and API routes are separate compilation units in Next.js's Pages Router — each gets its own instance of this module, even within one Node process, so module-scoped state is NOT shared between the page reading the cache and the API route invalidating it. globalThis is the one thing every compilation unit shares, so the actual cache lives there. Namespaced by NEXT_PUBLIC_APPLICATION_NAME so multiple apps sharing one Node process (e.g. a monorepo) never collide on the same globalThis key.
const GLOBAL_KEY = `__${process.env.NEXT_PUBLIC_APPLICATION_NAME}_webSettingsCacheStore`;
globalThis[GLOBAL_KEY] ??= {
  entry: null, // { data, expiresAt }
  inFlight: null, // Promise, de-dupes concurrent misses
};
const store = globalThis[GLOBAL_KEY];

// Dedicated instance, deliberately separate from the shared api client in axiosMiddleware.js: WEB_SETTINGS is public, so it needs none of that client's auth/locale/role headers or its 401 handling (Swal/Router calls that only make sense in a browser, not mid-SSR-render on the server).
const webSettingsApi = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}`,
});

const fetchWebSettingsFromServer = async (signal) => {
  const { data } = await webSettingsApi.get(apiEndpoints.WEB_SETTINGS, { signal });
  return data?.data ?? null;
};

const fetchWebSettingsFromClient = async () => {
  const response = await api.getWebSetting();
  return response?.data ?? null;
};

// Toggle with WEB_SETTINGS_CACHE_DEBUG=true in Vercel's project env vars (or locally) to trace cache hit/miss/dedupe/expiry decisions. Off by default to avoid noisy logs in normal production traffic.
const DEBUG = process.env.WEB_SETTINGS_CACHE_DEBUG === "true";
const log = (...args) => {
  if (DEBUG) console.log("[webSettingsCache]", new Date().toISOString(), ...args);
};

export const getWebSettingsCached = async (signal) => {
  if (typeof window !== "undefined") {
    log("client-side call, bypassing cache");
    return fetchWebSettingsFromClient();
  }

  if (store.entry) {
    if (store.entry.expiresAt > Date.now()) {
      log("HIT", { msRemaining: store.entry.expiresAt - Date.now() });
      return store.entry.data;
    }
    log("EXPIRED", { expiredMsAgo: Date.now() - store.entry.expiresAt });
  }

  // A request-local deadline must neither inherit nor cancel another page's fetch.
  if (!signal && store.inFlight) {
    log("DEDUPE (joining in-flight request)");
    return store.inFlight;
  }

  log("MISS (fetching from server)");
  const startedAt = Date.now();
  const promise = fetchWebSettingsFromServer(signal)
    .then((data) => {
      store.entry = { data, expiresAt: Date.now() + TTL_MS };
      log("POPULATED", { durationMs: Date.now() - startedAt, ttlMs: TTL_MS });
      return data;
    })
    .catch((error) => {
      log("FETCH ERROR", { message: error?.message });
      throw error;
    })
    .finally(() => {
      if (!signal) store.inFlight = null;
    });

  if (!signal) store.inFlight = promise;
  return promise;
};

export const invalidateWebSettingsCache = () => {
  log("INVALIDATE");
  store.entry = null;
};
