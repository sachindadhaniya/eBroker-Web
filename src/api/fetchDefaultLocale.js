import { getWebSettingsCached } from "@/lib/webSettingsCache";

// Reads the site's configured default locale via the shared, cached WEB_SETTINGS fetch (see webSettingsCache.js) — same request webSettingsQueryDef reads, so resolving the locale here never causes a second, redundant network call.
// Every caller falls back to "en" when this returns null, so under SSR_META_ONLY this skips
// the cache lookup entirely (the last remaining webSettings-cache touch point once ssrPrefetch
// itself is skipped) and just lets that same "en" fallback kick in — zero backend/cache calls.
export const fetchDefaultLocale = async (signal) => {
  if (process.env.SSR_META_ONLY === "true") return null;
  try {
    const webSettingsData = await getWebSettingsCached(signal);
    return webSettingsData?.default_language || null;
  } catch (error) {
    if (!signal?.aborted) console.error("Error fetching default locale:", error);
    return null;
  }
};
