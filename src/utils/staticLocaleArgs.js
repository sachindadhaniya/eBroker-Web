import manifest from "@/lib/localeManifest.generated.json";

// Extra route-building inputs only a static export needs, so a language or country added after the build still resolves; both are empty in SSR, which keeps its behavior untouched
export const staticLocaleArgs = () =>
  process.env.NEXT_PUBLIC_SEO === "false" ? { knownCountrySlugs: manifest.countrySlugs } : {};

export const staticPageNames = () =>
  process.env.NEXT_PUBLIC_SEO === "false" ? manifest.pageNames || null : null;
