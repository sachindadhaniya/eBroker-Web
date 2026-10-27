import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useResolvedLocale } from "./useResolvedLocale";

// The locale code to build user-facing links and labels from. `router.query.lang` isn't safe: it's only populated when the URL carries ?lang=, so a bare "/" request renders "?lang=undefined" in the SSR HTML crawlers see. Redux's LanguageSettings isn't safe either: redux-persist rehydrates a stale active_language synchronously on the client's first render while SSR renders with an empty store, causing a hydration mismatch (same fix as Header.jsx's currentLang). So: use the SSR-resolved locale (cookie -> query -> site default -> "en", resolved in getServerSideProps, read from the dehydrated cache) until mount, then the real Redux value; the post-mount handover is a normal update, not part of hydration comparison.
export const useActiveLocale = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const resolvedLocale = useResolvedLocale();
  const activeLang = useSelector((state) => state.LanguageSettings?.active_language);
  const defaultLang = useSelector((state) => state.LanguageSettings?.default_language);

  // Static-export builds (NEXT_PUBLIC_SEO="false") have no getServerSideProps/dehydrated cache, so resolvedLocaleQueryDef's queryFn hasn't resolved on first render and useResolvedLocale() is undefined; without this fallback the prerendered HTML would carry "?lang=undefined" — the exact thing this hook prevents. "en" matches the fallback useResolvedLocale/CustomLink already use and is only a pre-mount placeholder — the real locale takes over on first update.
  const preMountLocale = resolvedLocale || "en";

  return hasMounted
    ? (activeLang || resolvedLocale || defaultLang || preMountLocale)
    : preMountLocale;
};
