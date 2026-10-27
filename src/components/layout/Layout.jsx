import Cookies from "js-cookie";
import * as api from "@/api/apiRoutes";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setWebSettings } from "@/redux/slices/webSettingSlice";
import {
  setActiveLanguage,
  setCurrentLanguage,
  setDefaultLanguage,
  setIsFetched,
  setLanguages, setIsLanguageLoaded
} from "@/redux/slices/languageSlice";
import {
  setCountries,
  setDefaultCountry,
  setIsCountryLoaded,
} from "@/redux/slices/countrySlice";
<<<<<<< HEAD

=======
>>>>>>> stage/pre-merge-working-tree
import { useRouter } from "next/router";
import { setCategories, setInitialLoadComplete } from "@/redux/slices/cacheSlice";
import withAuth from "../HOC/withAuth";
import Header from "./Header";
import Footer from "./Footer";
import FullScreenSpinLoader from "../ui/loaders/FullScreenSpinLoader";
// Service worker registration and the global foreground listener are handled by FCMProvider in pages/_app.js — no push notification wrapper needed here.

import { useTranslation } from "../context/TranslationContext";
import CookieComponent from "../cookie/Cookie";
import Cookies from "js-cookie";
import PWAInstallButton from "../PWAInstallButton";
import UnderMaintenance from "../under-maintenance/UnderMaintenance";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import SomethingWentWrong from "../error/SomethingWentWrong";
import { updateUserProfile } from "@/redux/slices/authSlice";
import { useResolvedLocale } from "@/hooks/useResolvedLocale";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";
import { webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef, countriesQueryDef } from "@/lib/siteQueries";

const Layout = ({ children }) => {
  const router = useRouter();
  const t = useTranslation()
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [isInitialLoading, setIsInitialLoading] = useState(false); // Only for initial app load
  const [isRouteChanging, setIsRouteChanging] = useState(false); // Only for route changes
  const [isError, setIsError] = useState(false);
  // Starts false on both server and the client's first render so SSR output matches exactly; only flips true after mount (effect below), keeping isPageNotReady from gating the very first paint (webSettings/language bootstrap can never be "ready" during SSR).
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  const hasRehydrated = useHasRehydrated();
  const isLoadCompleted = useSelector((state) => state.cacheData.initialLoadComplete); // Track if initial load finished

  // Get language settings from Redux
  const defaultLanguage = useSelector((state) => state.LanguageSettings?.default_language);
  const activeLanguage = useSelector((state) => state.LanguageSettings?.active_language);
  const isFetched = useSelector((state) => state.LanguageSettings?.isFetched);
  const isLanguageLoaded = useSelector((state) => state.LanguageSettings?.isLanguageLoaded);
  const currentLanguage = useSelector((state) => state.LanguageSettings?.current_language);
  const availableLanguages = useSelector((state) => state.LanguageSettings?.languages);
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const userData = useSelector((state) => state.User?.data);
  const currentRole = useSelector((state) => state?.User)?.role
  const underMaintenance = webSettings?.web_maintenance_mode === "1";
  const allowCookies = webSettings?.allow_cookies;

  // Get locale from router query params
  const urlLocale = router.query?.lang;

  // SSR-resolved locale (cookie -> query -> site default -> "en", see pages/index.jsx), identical on server and first client render; used as the query key when the URL has no lang param yet, so this hits the SSR-prefetched cache instead of refetching.
  const resolvedLocale = useResolvedLocale();

  const isUserListingPages = router?.asPath?.startsWith("/user/")

  // Raw web settings data only — same queryKey pages/index.jsx prefetches server-side, so refetchOnMount:false skips refetching when SSR already provided fresh data; DOM side effects and Redux dispatch live in the effect below (keyed on .data) so they run once regardless of source.
  const webSettingsQuery = useQuery(webSettingsQueryDef());

  useEffect(() => {
    const data = webSettingsQuery.data;
    if (!data || typeof document === "undefined") return;

    document.documentElement.style.setProperty("--primary-color", data?.system_color);
    document.documentElement.style.setProperty("--primary-category-background", data?.category_background);
    document.documentElement.style.setProperty("--primary-sell", data?.sell_web_color);
    document.documentElement.style.setProperty("--primary-rent", data?.rent_web_color);
    document.documentElement.style.setProperty("--primary-sell-bg", data?.sell_web_background_color);
    document.documentElement.style.setProperty("--primary-rent-bg", data?.rent_web_background_color);
    document.querySelectorAll("link[rel='icon']").forEach((link) => {
      link.href = data?.web_favicon;
    });

    dispatch(setWebSettings({ data }));
    dispatch(setLanguages({ data: data.languages }));
    dispatch(setDefaultLanguage({ data: data.default_language }));
  }, [webSettingsQuery.data, dispatch]);

  useEffect(() => {
    if (webSettingsQuery.isError) {
      setIsError(true);
    }
  }, [webSettingsQuery.isError]);

  // Uses the same shared queryKey as PropertySideFilter/ProjectSideFilter/SearchBox (categoriesFilterQueryDef, limit 10) instead of a raw api.getCategoriesApi() call, so fetchQuery dedupes with SearchBox's independent get_categories request instead of firing a second one.
  const fetchCategories = useCallback(async (localeCode) => {
    try {
      const response = await queryClient.fetchQuery(categoriesFilterQueryDef(10, localeCode));
      dispatch(setCategories({ data: response.data }));
      return true;
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      return false;
    }
  }, [dispatch, queryClient]);

  // Keyed by the URL's lang param once present, falling back to the SSR-resolved locale beforehand, matching whatever pages/index.jsx's GSSP prefetched — hits that cache on mount instead of firing a duplicate request.
  const languageDataLocale = urlLocale || resolvedLocale;
  const languageDataQuery = useQuery(languageDataQueryDef(languageDataLocale));

  // document.dir must follow the active language every load, not only when fetchLanguageData() runs — that function early-returns when Redux already holds the locale, which redux-persist restores for returning visitors, so a normal ?lang=ar load skipped the dir-setting branch entirely: <html> got no dir attribute and every Tailwind rtl: variant ([dir="rtl"] selectors) went inert, rendering LTR with Arabic text. Driving dir off the query's data instead ties it to the actually-active language, not whether a fetch ran.
  useEffect(() => {
    const rtl = languageDataQuery.data?.rtl;
    if (rtl === undefined || typeof document === "undefined") return;
    const dir = rtl === 1 ? "rtl" : "ltr";
    document.dir = dir;
    if (languageDataLocale) document.documentElement.lang = languageDataLocale;
    // Mirrored into a cookie so _document.js can emit dir on the very first paint of the next request — it can't derive this itself since the rtl flag comes from the languages API and _document makes no network call (runs on every page request).
    Cookies.set("dir", dir, { expires: 365 });
  }, [languageDataQuery.data?.rtl, languageDataLocale]);

  // Tracks the most recently *requested* locale (set synchronously before the await). If the URL's lang changes again while an older fetchLanguageData() call is in flight, its stale response would otherwise win the race and dispatch setActiveLanguage() back to a locale the user already left.
  const latestLocaleRequestRef = useRef(null);

  const fetchCountries = useCallback(async () => {
    try {
      const response = await api.getCountries();
      const countries = response?.data || [];
      dispatch(setCountries({ data: countries }));
      if (countries.length > 0) {
        dispatch(setDefaultCountry({ data: countries[0] }));
      }
      return countries;
    } catch (error) {
      console.error("Failed to fetch countries:", error);
      return [];
    } finally {
      dispatch(setIsCountryLoaded({ data: true }));
    }
  }, [dispatch]);

  // Both fetchLanguageData and the mount effect below legitimately want to push the locale, and
  // they chain (fetchLanguageData flips isLanguageLoaded, which re-runs that effect) — so every
  // locale load sent this POST twice. Keyed by user so a re-login still re-sends.
  const lastNotifiedLanguageRef = useRef(null);

  const changeNotificationLanguage = useCallback(async (language_code) => {
    if (!language_code) return null;

    const notificationKey = `${userData?.id || ""}:${language_code}`;
    if (lastNotifiedLanguageRef.current === notificationKey) return null;
    // Claimed before the await so the two call sites can't both pass the check in the same tick.
    lastNotifiedLanguageRef.current = notificationKey;

    try {
      const res = await api.updateNotificationLanguageApi({ language_code });
      return res?.data;
    } catch (error) {
      console.error('Failed to update notification language:', error);
      // Cleared so a transient failure doesn't permanently suppress the retry.
      lastNotifiedLanguageRef.current = null;
      return null;
    }
  }, [userData?.id]);

  const fetchLanguageData = useCallback(
    async (localeCode) => {
      if (!localeCode) return false;

      // Skip if this is the current active language and data is already loaded
      if (localeCode === activeLanguage && isLanguageLoaded) {
        return true;
      }

      try {
        // Uses the same react-query cache/dedup as the languageDataQuery hook above (identical queryKey) instead of a raw api.getLanguageData() call — fetchQuery returns the SSR-hydrated/cached value with zero requests when fresh (staleTime: Infinity) and dedupes with any in-flight fetch from the hook. The old manual "reuse if it matches" check was a race that could cause a genuine duplicate get_languages request on some loads.
        const data = await queryClient.fetchQuery(languageDataQueryDef(localeCode));

        // Bail out if a newer locale request started while this one was in flight — dispatching now would overwrite the newer, already-applied language with this stale one.
        if (latestLocaleRequestRef.current !== localeCode) {
          return false;
        }

        if (data?.rtl === 1) {
          document.dir = "rtl";
        } else {
          document.dir = "ltr";
        }

        document.documentElement.lang = localeCode;
        if (userData) {
          await changeNotificationLanguage(localeCode);
        }

        // Set active language to the requested locale
        dispatch(setActiveLanguage({ data: localeCode }));
        dispatch(setCurrentLanguage({ data }));
        dispatch(setIsFetched({ data: true }));
        Cookies.set("lang", localeCode, { expires: 365 });

        if (typeof window !== "undefined") {
          Cookies.set("language_code", localeCode, { expires: 365, sameSite: "Lax", path: "/" });
        }

        // Also fetch categories to ensure they're updated with new language
        await fetchCategories(localeCode);

        // Finally mark language as loaded after all dependent data is refreshed
        dispatch(setIsLanguageLoaded({ data: true }));

        return true;
      } catch (error) {
        console.error(
          `Failed to fetch language data for ${localeCode}:`,
          error,
        );
        return false;
      }
    },
    [dispatch, activeLanguage, isLanguageLoaded, fetchCategories, queryClient, userData],
  );


  // Countries rarely change, so stale time long — avoid refetch on every mount/focus
  const countriesQuery = useQuery({
    queryKey: ['countries'],
    queryFn: fetchCountries,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  })

<<<<<<< HEAD

  const fetchCountries = useCallback(async () => {
    try {
      const response = await api.getCountries();
      const countries = response?.data || [];
      dispatch(setCountries({ data: countries }));
      if (countries.length > 0) {
        dispatch(setDefaultCountry({ data: countries[0] }));
      }
      return countries;
    } catch (error) {
      console.error("Failed to fetch countries:", error);
      return [];
    } finally {
      dispatch(setIsCountryLoaded({ data: true }));
    }
  }, [dispatch]);

  const countriesQuery = useQuery({
    queryKey: ['countries'],
    queryFn: fetchCountries,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

=======
>>>>>>> stage/pre-merge-working-tree
  // Fetch User Data
  const fetchUserData = async () => {
    try {
      const res = await api.getUserProfileApi();
      if (res.data) {
        // Update Redux store with the fetched user data
        dispatch(
          updateUserProfile({
            data: res?.data,
          }),
        );
        return res?.data;
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  const fetchUserProfileQuery = useQuery({
    queryKey: ['userProfile'],
    queryFn: fetchUserData,
    enabled: !!userData?.id, // Only fetch if user ID is available
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  })



  useEffect(() => {
    // Wait for the language to actually resolve — on a direct link hit
    // this effect can fire as soon as auth restores, before
    // currentLanguage/activeLanguage populate, sending update-language with
    // no language_code at all.
    if (userData?.id && isLanguageLoaded) {
      changeNotificationLanguage(currentLanguage?.code || activeLanguage || resolvedLocale);
    }

    // Allow agents to view their own property/project detail pages via Layout
    const isAgentDetailRoute =
      router?.pathname?.startsWith('/agent/my-property') ||
      router?.pathname?.startsWith('/agent/my-project');

    if (currentRole === "agent" && !isAgentDetailRoute) {
      toast.error(t("pleaseSwitchToUser"))
      router?.replace(`/agent/dashboard?lang=${activeLanguage}`)
    }
  }, [userData?.id, isLanguageLoaded])

  // Handle language query parameter initialization and validation
  useEffect(() => {
    const handleLanguageFromUrl = async () => {
      // Don't update language during fallback or if router is not ready
      if (!router.isReady || router.isFallback) return;

      // Wait for languages to be available
      if (!availableLanguages || availableLanguages.length === 0) return;

      const { lang } = router.query;

      try {
        let shouldUpdateUrl = false;
<<<<<<< HEAD
        let savedCookieLang = null;
        if (typeof window !== "undefined") {
          const raw = Cookies.get("language_code");
          if (raw && availableLanguages.some((l) => l.code === raw)) {
            savedCookieLang = raw;
          }
        }
        let langToUse = savedCookieLang || currentLanguage?.code || defaultLanguage || "en";
=======
        // resolvedLocale (SSR-resolved: cookie -> query -> site default) is available immediately on mount, before Redux's currentLanguage/defaultLanguage populate — using it ahead of the hardcoded "en" fallback corrects the URL to the right locale straight away instead of briefly defaulting to English on a non-English site.
        let langToUse = currentLanguage?.code || defaultLanguage || resolvedLocale || "en";
>>>>>>> stage/pre-merge-working-tree

        // Case 1: No lang parameter in URL
        if (!lang) {
          shouldUpdateUrl = true;
        }
        // Case 2: Invalid/unsupported lang code in URL
        else if (!availableLanguages.some((l) => l.code === lang)) {
          shouldUpdateUrl = true;
        }
        // Case 3: Valid lang in URL but different from current - need to load it
        else if (lang !== activeLanguage) {
          langToUse = lang;
          // Don't update URL, just load the language data
          shouldUpdateUrl = false;
        }

        // Update URL with language parameter if needed
        if (shouldUpdateUrl) {
          const currentQuery = { ...router.query };
          currentQuery.lang = langToUse;
          // Replace URL without adding a new history entry
          router.replace(
            {
              pathname: router.pathname,
              query: currentQuery,
            },
            undefined,
            { shallow: true }
          );
        }
      } catch (error) {
        console.error("Error handling language parameters:", error);
      }
    };

    handleLanguageFromUrl();
  }, [
    router,
    router.isReady,
    currentLanguage?.code,
    defaultLanguage,
    resolvedLocale,
    availableLanguages,
    activeLanguage,
  ]);

  // Fetch countries on every mount (hard reload); fail soft so the app never blocks on this. Goes through countriesQueryDef/queryClient.fetchQuery (same pattern as fetchCategories below) so it shares one cache entry with Header.jsx's own useQuery(countriesQueryDef()) instead of both independently firing get-countries.
  useEffect(() => {
    const loadCountries = async () => {
      try {
        const countries = await queryClient.fetchQuery(countriesQueryDef());
        dispatch(setCountries({ data: countries }));
        if (countries.length > 0) {
          dispatch(setDefaultCountry({ data: countries[0] }));
        }
      } catch (error) {
        console.error("Failed to fetch countries:", error);
      } finally {
        dispatch(setIsCountryLoaded({ data: true }));
      }
    };

    loadCountries();
  }, [dispatch, queryClient]);

  // Fetch language data on initial load, manual change, or language inactive conflict. Tracked via a ref (not the isLoadCompleted Redux flag) since this effect is the only place that dispatches setInitialLoadComplete — putting isLoadCompleted in the deps made the effect re-trigger itself the instant that dispatch landed, firing fetchLanguageData (and fetchCategories/changeNotificationLanguage/getLanguageData inside it) a second time every load. A ref preserves "only show the spinner on the very first load" without being a reactive dependency.
  const hasLoadedLanguageRef = useRef(false);
  useEffect(() => {
    const loadLanguageData = async () => {
      const targetLocale = urlLocale || resolvedLocale;
      // Skip if no language code available yet
      if (!targetLocale) return;

      // Mark this as the latest requested locale before awaiting anything, so an older in-flight request (e.g. a previous urlLocale) can detect it's been superseded once it resolves.
      latestLocaleRequestRef.current = targetLocale;

      // fetchLanguageData bails out immediately (no fetch, no dispatch) when this is already true — exactly what redux-persist rehydration produces for a returning visitor. Flipping isInitialLoading on anyway would still bounce isPageNotReady false->true->false, unmounting/remounting {children} for no reason and double-firing every data-fetching effect underneath (e.g. get-added-properties, ad-banners in UserPropertyDetails). Only show the loader when a real fetch is about to happen.
      const alreadyLoaded = targetLocale === activeLanguage && isLanguageLoaded;

      // Only show loading for initial app load
      if (!hasLoadedLanguageRef.current && !alreadyLoaded) {
        setIsInitialLoading(true);
      }
      try {
        await fetchLanguageData(targetLocale);
      } catch (error) {
        console.error("Error loading language data:", error);
        setIsError(true);
      } finally {
        hasLoadedLanguageRef.current = true;
        dispatch(setInitialLoadComplete(true));
        setIsInitialLoading(false);
      }
    };

    loadLanguageData();

    return () => { };
  }, [urlLocale, resolvedLocale]);

  // Show loader for initial load/route changes only once mounted (see hasMounted above), so SSR and crawler-visible HTML always render real content instead of this loader. Gated behind NEXT_PUBLIC_SEO==="true" (VPS/SSR builds only): the static-export build prerenders every page with no real request context, and skipping this gate there risks surfacing latent bugs in not-yet-migrated pages previously masked by the loader — static-export must stay byte-for-byte unchanged, so it keeps the original always-gated-from-mount behavior.
  const isSsrBuild = process.env.NEXT_PUBLIC_SEO === "true";
  const isPageNotReady =
    (isSsrBuild ? hasMounted : true) &&
    (isInitialLoading ||
      webSettingsQuery.isLoading ||
      countriesQuery.isLoading ||
      !isLanguageLoaded ||
      !isFetched ||
      !isLoadCompleted ||
      // Without this, {children} can mount before redux-persist's rehydration lands, then a persisted slice (LanguageSettings, User, ...) changes value once rehydration completes — re-triggering every data-fetching effect in the page a second time (e.g. get-added-properties, ad-banners in UserPropertyDetails). Holding the mount until hasRehydrated guarantees no persisted value changes out from under it post-mount.
      !hasRehydrated);

  if (underMaintenance) {
    return (
      <UnderMaintenance />
    )
  }

  if (isError) {
    return <SomethingWentWrong />;
  }

  // {children} must stay mounted regardless of isPageNotReady once rendered. isPageNotReady is forced false on the very first render so SSR/first paint match; once hasMounted flips true it re-evaluates and can find webSettingsQuery/language still loading (any ssr:false page never gets SSR-prefetched data), flipping back to "not ready". Previously that rendered <FullScreenSpinLoader/> INSTEAD of {children}, unmounting/remounting the page and re-running every effect from scratch — a real duplicate-request bug (get-added-properties/ad-banners firing twice in UserPropertyDetails), not just a wasted render. FullScreenSpinLoader is a `fixed inset-0 z-50` opaque overlay, so rendering it alongside {children} instead looks identical with none of the remount cost.
  return (
    <>
      <Header />
      <main className={`h-full ${isUserListingPages ? "" : "min-h-screen"} w-full`}>{children}</main>
      <Footer />
      {allowCookies && <CookieComponent />}
      {process.env.NEXT_PUBLIC_PWA_ENABLED === "true" && (
        <PWAInstallButton />
      )}
      {isPageNotReady && <FullScreenSpinLoader />}
    </>
  );
};

export default withAuth(Layout);
