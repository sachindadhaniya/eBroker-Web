import Head from "next/head";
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
  setLanguages,
  setIsLanguageLoaded,
} from "@/redux/slices/languageSlice";
import {
  setCountries,
  setDefaultCountry,
  setIsCountryLoaded,
} from "@/redux/slices/countrySlice";

import { useRouter } from "next/router";
import { setCategories, setInitialLoadComplete } from "@/redux/slices/cacheSlice";
import withAuth from "../HOC/withAuth";
import Header from "./Header";
import Footer from "./Footer";
import FullScreenSpinLoader from "../ui/loaders/FullScreenSpinLoader";
// Service worker registration and the global foreground listener are handled by FCMProvider in pages/_app.js — no push notification wrapper needed here.

import { useTranslation } from "../context/TranslationContext";
import CookieComponent from "../cookie/Cookie";
import PWAInstallButton from "../PWAInstallButton";
import UnderMaintenance from "../under-maintenance/UnderMaintenance";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import SomethingWentWrong from "../error/SomethingWentWrong";
import AiSmartMatchModal from "../ai/AiSmartMatchModal";
import PropertyAiCopilotModal from "../ai/PropertyAiCopilotModal";
import UnifiedAiFab from "../ai/UnifiedAiFab";
import { Sparkles } from "lucide-react";
import { updateUserProfile } from "@/redux/slices/authSlice";
import { useResolvedLocale } from "@/hooks/useResolvedLocale";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";
import {
  webSettingsQueryDef,
  languageDataQueryDef,
  categoriesFilterQueryDef,
  countriesQueryDef,
} from "@/lib/siteQueries";

const Layout = ({ children }) => {
  const router = useRouter();
  const t = useTranslation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [isInitialLoading, setIsInitialLoading] = useState(false); // Only for initial app load
  const [isRouteChanging, setIsRouteChanging] = useState(false); // Only for route changes
  const [isError, setIsError] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isSmartMatchOpen, setIsSmartMatchOpen] = useState(false);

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
  const currentRole = useSelector((state) => state?.User)?.role;
  const underMaintenance = webSettings?.web_maintenance_mode === "1";
  const allowCookies = webSettings?.allow_cookies;

  // Get locale from router query params
  const urlLocale = router.query?.lang;

  // SSR-resolved locale (cookie -> query -> site default -> "en", see pages/index.jsx), identical on server and first client render; used as the query key when the URL has no lang param yet, so this hits the SSR-prefetched cache instead of refetching.
  const resolvedLocale = useResolvedLocale();

  const isUserListingPages = router?.asPath?.startsWith("/user/");

  // Raw web settings data only — same queryKey pages/index.jsx prefetches server-side, so refetchOnMount:false skips refetching when SSR already provided fresh data; DOM side effects and Redux dispatch live in the effect below (keyed on .data) so they run once regardless of source.
  const webSettingsQuery = useQuery(webSettingsQueryDef());

  useEffect(() => {
    const data = webSettingsQuery.data;
    if (!data || typeof document === "undefined") return;

    const primaryColor = data?.theme_primary_color || data?.system_color || "#0453fb";
    const hoverColor = data?.theme_hover_color || "#0346d8";
    const headerBg = data?.header_background_color || "#ffffff";
    const headerText = data?.header_text_color || "#1f2937";
    const topBarBg = data?.top_bar_background_color || primaryColor;
    const topBarText = data?.top_bar_text_color || "#ffffff";
    const footerBg = data?.footer_background_color || "#181818";
    const footerText = data?.footer_text_color || "#9ca3af";
    const footerHeading = data?.footer_heading_color || "#ffffff";
    const featuredBadgeBg = data?.badge_featured_bg_color || "#f59e0b";
    const verifiedBadgeBg = data?.badge_verified_bg_color || "#10b981";

    document.documentElement.style.setProperty("--primary-color", primaryColor);
    document.documentElement.style.setProperty("--primary-color-dark", hoverColor);
    document.documentElement.style.setProperty("--primary-hover", hoverColor);
    document.documentElement.style.setProperty("--primary-color-light", "#6b9dff");
    document.documentElement.style.setProperty("--brand-color", footerBg);
    document.documentElement.style.setProperty("--header-bg", headerBg);
    document.documentElement.style.setProperty("--header-text", headerText);
    document.documentElement.style.setProperty("--top-bar-bg", topBarBg);
    document.documentElement.style.setProperty("--top-bar-text", topBarText);
    document.documentElement.style.setProperty("--footer-bg", footerBg);
    document.documentElement.style.setProperty("--footer-text", footerText);
    document.documentElement.style.setProperty("--footer-heading", footerHeading);
    document.documentElement.style.setProperty("--badge-featured-bg", featuredBadgeBg);
    document.documentElement.style.setProperty("--badge-verified-bg", verifiedBadgeBg);
    if (data?.primary_font_family) {
      document.documentElement.style.setProperty("--font-primary", `'${data.primary_font_family}', sans-serif`);
    }
    const radiusMap = { sharp: "4px", rounded: "12px", pill: "20px" };
    const shadowMap = {
      flat: "none",
      soft: "0 4px 20px -2px rgba(15, 23, 42, 0.08)",
      elevated: "0 16px 36px -6px rgba(15, 23, 42, 0.16)",
    };
    const root = document.documentElement;
    root.style.setProperty("--ui-radius", radiusMap[data?.ui_border_radius] || "12px");
    root.style.setProperty("--card-shadow", shadowMap[data?.card_shadow_style] || shadowMap.soft);
    if (data?.container_max_width) {
      root.style.setProperty("--container-max-width", data.container_max_width);
    }
    if (data?.ui_border_radius) root.setAttribute("data-ui-radius", data.ui_border_radius);
    if (data?.card_shadow_style) root.setAttribute("data-card-shadow", data.card_shadow_style);
    if (data?.button_style) root.setAttribute("data-button-style", data.button_style);
    if (data?.theme_mode) {
      const isDarkMode = data.theme_mode === "dark";
      root.setAttribute("data-theme", isDarkMode ? "dark" : "light");
      root.classList.toggle("dark", isDarkMode);
    }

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
    if (webSettingsQuery.isError && !webSettings) {
      console.error("Web settings query error:", webSettingsQuery.error);
      setIsError(true);
    }
  }, [webSettingsQuery.isError, webSettings, webSettingsQuery.error]);

  // Uses the same shared queryKey as PropertySideFilter/ProjectSideFilter/SearchBox (categoriesFilterQueryDef, limit 10) instead of a raw api.getCategoriesApi() call, so fetchQuery dedupes with SearchBox's independent get_categories request instead of firing a second one.
  const fetchCategories = useCallback(
    async (localeCode) => {
      try {
        const response = await queryClient.fetchQuery(categoriesFilterQueryDef(10, localeCode));
        dispatch(setCategories({ data: response.data }));
        return true;
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        return false;
      }
    },
    [dispatch, queryClient]
  );

  // Countries query shared with Header and other components
  const countriesQuery = useQuery(countriesQueryDef());

  useEffect(() => {
    if (countriesQuery.data) {
      dispatch(setCountries({ data: countriesQuery.data }));
      if (countriesQuery.data.length > 0) {
        dispatch(setDefaultCountry({ data: countriesQuery.data[0] }));
      }
      dispatch(setIsCountryLoaded({ data: true }));
    }
  }, [countriesQuery.data, dispatch]);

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

  const changeNotificationLanguage = useCallback(async (language_code) => {
    if (!language_code) return null;
    try {
      const res = await api.updateNotificationLanguageApi({ language_code });
      return res?.data;
    } catch (error) {
      console.error("Failed to update notification language:", error);
      return null;
    }
  }, []);

  const fetchLanguageData = useCallback(
    async (localeCode) => {
      if (!localeCode) return false;

      // Skip if this is the current active language and data is already loaded
      if (localeCode === activeLanguage && isLanguageLoaded) {
        return true;
      }

      try {
        const response = await queryClient.fetchQuery(languageDataQueryDef(localeCode));
        if (response) {
          if (response?.rtl === 1) {
            document.dir = "rtl";
          } else {
            document.dir = "ltr";
          }

          document.documentElement.lang = localeCode;
          if (userData?.id) {
            changeNotificationLanguage(localeCode);
          }

          // Set active language to the requested locale
          dispatch(setActiveLanguage({ data: localeCode }));
          dispatch(setCurrentLanguage({ data: response }));
          dispatch(setIsFetched({ data: true }));

          // Also fetch categories to ensure they're updated with new language
          await fetchCategories(localeCode);

          // Finally mark language as loaded after all dependent data is refreshed
          dispatch(setIsLanguageLoaded({ data: true }));

          return true;
        }
        return false;
      } catch (error) {
        console.error(`Failed to fetch language data for ${localeCode}:`, error);
        // Ensure state progresses gracefully with fallback translation
        dispatch(setIsLanguageLoaded({ data: true }));
        dispatch(setIsFetched({ data: true }));
        return false;
      }
    },
    [dispatch, activeLanguage, isLanguageLoaded, fetchCategories, userData?.id, queryClient, changeNotificationLanguage]
  );

  // Fetch User Data
  const fetchUserData = async () => {
    try {
      const res = await api.getUserProfileApi();
      if (res.data) {
        // Update Redux store with the fetched user data
        dispatch(
          updateUserProfile({
            data: res?.data,
          })
        );
        return res?.data;
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  const fetchUserProfileQuery = useQuery({
    queryKey: ["userProfile"],
    queryFn: fetchUserData,
    enabled: !!userData?.id, // Only fetch if user ID is available
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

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
      router?.pathname?.startsWith("/agent/my-property") ||
      router?.pathname?.startsWith("/agent/my-project");

    if (currentRole === "agent" && !isAgentDetailRoute) {
      toast.error(t("pleaseSwitchToUser"));
      router?.replace(`/agent/dashboard?lang=${activeLanguage}`);
    }
  }, [userData?.id, isLanguageLoaded, currentLanguage?.code, activeLanguage, resolvedLocale, currentRole, router, t, changeNotificationLanguage]);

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

        // resolvedLocale (SSR-resolved: cookie -> query -> site default) is available immediately on mount, before Redux's currentLanguage/defaultLanguage populate — using it ahead of the hardcoded "en" fallback corrects the URL to the right locale straight away instead of briefly defaulting to English on a non-English site.
        let langToUse = currentLanguage?.code || defaultLanguage || resolvedLocale || "en";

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

  // Fetch language data on initial load, manual change, or language inactive conflict. Tracked via a ref (not the isLoadCompleted Redux flag) since this effect is the only place that dispatches setInitialLoadComplete — putting isLoadCompleted in the deps made the effect re-trigger itself the instant that dispatch landed, firing fetchLanguageData (and fetchCategories/changeNotificationLanguage/getLanguageData inside it) a second time every load. A ref preserves "only show the spinner on the very first load" without being a reactive dependency.
  const hasLoadedLanguageRef = useRef(false);
  useEffect(() => {
    const loadLanguageData = async () => {
      const targetLocale = urlLocale || resolvedLocale || defaultLanguage || "en";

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
        // Fail soft so the site is never blocked
        dispatch(setIsLanguageLoaded({ data: true }));
        dispatch(setIsFetched({ data: true }));
      } finally {
        hasLoadedLanguageRef.current = true;
        dispatch(setInitialLoadComplete(true));
        setIsInitialLoading(false);
      }
    };

    loadLanguageData();

    return () => {};
  }, [urlLocale, resolvedLocale, activeLanguage, isLanguageLoaded, fetchLanguageData, dispatch]);

  // Safety timeout: Never let the full-screen loader block the user indefinitely if a background query stalls
  const [loadTimeoutReached, setLoadTimeoutReached] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadTimeoutReached(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const isSsrBuild = process.env.NEXT_PUBLIC_SEO === "true";
  const isPageNotReady =
    !loadTimeoutReached &&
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
    return <UnderMaintenance />;
  }

  if (isError) {
    return <SomethingWentWrong />;
  }

  // {children} must stay mounted regardless of isPageNotReady once rendered. isPageNotReady is forced false on the very first render so SSR/first paint match; once hasMounted flips true it re-evaluates and can find webSettingsQuery/language still loading (any ssr:false page never gets SSR-prefetched data), flipping back to "not ready". Previously that rendered <FullScreenSpinLoader/> INSTEAD of {children}, unmounting/remounting the page and re-running every effect from scratch — a real duplicate-request bug (get-added-properties/ad-banners firing twice in UserPropertyDetails), not just a wasted render. FullScreenSpinLoader is a `fixed inset-0 z-50` opaque overlay, so rendering it alongside {children} instead looks identical with none of the remount cost.
  return (
    <>
      <Head>
        {webSettings?.primary_font_family && (
          <link
            rel="stylesheet"
            href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(webSettings.primary_font_family)}:wght@300;400;500;600;700;800&display=swap`}
          />
        )}
        {webSettings?.custom_css && (
          <style id="homzen-custom-appearance-css" dangerouslySetInnerHTML={{ __html: webSettings.custom_css }} />
        )}
        {webSettings?.custom_header_js && (
          <script id="homzen-custom-header-js" dangerouslySetInnerHTML={{ __html: webSettings.custom_header_js }} />
        )}
      </Head>
      <Header />
      <main className={`h-full ${isUserListingPages ? "" : "min-h-screen"} w-full`}>{children}</main>
      <Footer />
      {webSettings?.custom_footer_js && (
        <script id="homzen-custom-footer-js" dangerouslySetInnerHTML={{ __html: webSettings.custom_footer_js }} />
      )}
      {allowCookies && <CookieComponent />}
      {process.env.NEXT_PUBLIC_PWA_ENABLED === "true" && <PWAInstallButton />}
      {isPageNotReady && <FullScreenSpinLoader />}
      {/* Consolidated AI Assistant FAB Launcher & Modals */}
      <UnifiedAiFab
        onOpenSmartMatch={() => setIsSmartMatchOpen(true)}
        onOpenCopilot={() => setIsCopilotOpen(true)}
      />

      {/* AI Smart Match Vector & Voice Search Modal */}
      <AiSmartMatchModal
        isOpen={isSmartMatchOpen}
        onClose={() => setIsSmartMatchOpen(false)}
        showTrigger={false}
      />

      {/* AI Real Estate Copilot Interactive Advisor Modal */}
      <PropertyAiCopilotModal
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
      />
    </>
  );
};

export default withAuth(Layout);
