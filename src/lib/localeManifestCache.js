// Server-only cache of the locale manifest proxy.js routes by. Plain fetch (not axios) so the proxy bundle stays light.

// proxy.js and pages/api are separate bundles with separate module instances in one Node process, so only globalThis lets the revalidate endpoint reset what proxy.js reads
const GLOBAL_KEY = `__${process.env.NEXT_PUBLIC_APPLICATION_NAME}_localeManifestCacheStore`;
globalThis[GLOBAL_KEY] ??= { entry: null, inFlight: null };

const FETCH_TIMEOUT_MS = 3000;

// Set LOCALE_MANIFEST_DEBUG=true to trace manifest cache decisions; off by default to keep production logs quiet
export const log = (...args) => {
  if (process.env.LOCALE_MANIFEST_DEBUG === "true") console.log("[localeManifest]", new Date().toISOString(), ...args);
};

const getStore = () => globalThis[GLOBAL_KEY];
const getTtlMs = () => (parseInt(process.env.CACHE_TTL_MINUTES, 10) || 30) * 60 * 1000;

// "dynamic" fetches from the backend (single long-lived process); anything else uses the build-time JSON with no network (serverless, where globalThis isn't shared)
export const isDynamicManifestMode = () => process.env.LOCALE_MANIFEST_MODE === "dynamic";

const fetchFromBackend = async () => {
  const base = `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}`;
  log("FETCH start", `${base}get-system-languages-codes`);
  const res = await fetch(`${base}get-system-languages-codes`, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  log("FETCH status", res.status);
  if (!res.ok) throw new Error(`get-system-languages-codes ${res.status}`);
  const body = await res.json();
  if (body?.error) throw new Error(body?.message || "get-system-languages-codes error");

  const defaultLang = (body?.data?.default_language_code || "").toLowerCase();
  const languageCodes = (body?.data?.language_codes || []).map((code) => code.toLowerCase());
  // A malformed payload must not replace the last good manifest
  if (!defaultLang || languageCodes.length === 0) throw new Error("get-system-languages-codes returned an empty manifest");
  if (!languageCodes.includes(defaultLang)) languageCodes.push(defaultLang);

  log("FETCH ok", { defaultLang, languageCodes, countrySlugs: body?.data?.country_slugs });
  return { languageCodes, countrySlugs: body?.data?.country_slugs || [], defaultLang };
};

export const refreshLocaleManifest = () => {
  const store = getStore();
  // Concurrent callers (requests after expiry, repeated webhook calls) share one backend request
  if (store.inFlight) log("DEDUPE joined in-flight fetch");
  store.inFlight ??= fetchFromBackend()
    .then((data) => {
      store.entry = { data, expiresAt: Date.now() + getTtlMs() };
      return data;
    })
    .finally(() => {
      store.inFlight = null;
    });
  return store.inFlight;
};

// Never throws: fresh cache, else refresh, else stale last-known-good, else the build-time manifest
export const getLocaleManifest = async (frozenManifest) => {
  if (!isDynamicManifestMode()) return frozenManifest;
  const store = getStore();
  if (store.entry) {
    const pageNames = frozenManifest?.pageNames || store.entry.data.pageNames || [];
    if (store.entry.expiresAt <= Date.now()) {
      // Stale-while-revalidate: serve cached manifest immediately and refresh in background
      refreshLocaleManifest().catch((err) => {
        console.error("[localeManifestCache] background refresh failed:", err.message);
      });
    }
    return { ...store.entry.data, pageNames };
  }
  try {
    const data = await refreshLocaleManifest();
    return { ...data, pageNames: frozenManifest?.pageNames || data.pageNames || [] };
  } catch (err) {
    console.error("[localeManifestCache] refresh failed:", err.message);
    log("FALLBACK", "frozen json");
    return frozenManifest;
  }
};
