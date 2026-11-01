import { useRouteLocale } from "@/hooks/useRouteLocale";
import { useSiteDefaultLanguage } from "@/hooks/useSiteDefaultLanguage";
import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { staticLocaleArgs } from "@/utils/staticLocaleArgs";

// Env URL is only the SSR fallback: the browser's own origin is always the host the visitor is actually on (staging, preview, a custom domain)
const getOrigin = () =>
  typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_WEB_URL || "").replace(/\/+$/, "");

// Share links must carry the lang/country path segments of the page being shared, otherwise the crawler fetches the default-language page and the og tags come back in the wrong language.
export const useShareUrl = () => {
  const defaultLang = useSiteDefaultLanguage();
  const { activeLang, activeCountrySlug } = useRouteLocale();
  const mode = process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr";

  return (href, params = {}) => {
    const path = buildLocalizedPath({
      href,
      lang: activeLang,
      countrySlug: activeCountrySlug,
      defaultLang,
      mode,
      ...staticLocaleArgs(),
    });
    const query = new URLSearchParams({ ...params, share: "true" }).toString();
    return `${getOrigin()}${path}?${query}`;
  };
};
