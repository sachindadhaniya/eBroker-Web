"use client";
import dynamic from "next/dynamic";
import { beforeLogoutApi, getCustomPagesApi } from "@/api/apiRoutes";
import Logo from "@/assets/logo.png";
import WhiteLogo from "@/assets/whitelogo.png";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";
import { useSSRSafeLocation } from "@/hooks/useSSRSafeLocation";
import { logout } from "@/redux/slices/authSlice";
import { setLockedFilter } from "@/redux/slices/propertyListSlice";
import { setFCMToken } from "@/redux/slices/webSettingSlice";
import { setIsLanguageLoaded } from "@/redux/slices/languageSlice";
import { setActiveCountry } from "@/redux/slices/countrySlice";
import Cookies from "js-cookie";
import { clearLocationAction } from "@/redux/slices/locationSlice";
import GlobalCurrencySwitcher from "@/components/common/GlobalCurrencySwitcher";
import { showLoginSwal, truncate } from "@/utils/helperFunction";
import { buildLanguageSwitchUrl } from "@/utils/buildLanguageSwitchUrl";
import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { staticLocaleArgs } from "@/utils/staticLocaleArgs";
import Link from "next/link";
import { useRouter } from "next/router";

import { useEffect, useMemo, useRef, useState } from "react";

import toast from "react-hot-toast";
import { AiFillInstagram } from "react-icons/ai";
import { BiMapPin } from "react-icons/bi";
import { FaChevronDown, FaExclamation, FaFacebookF, FaRegClock, FaRegUserCircle, FaYoutube } from "react-icons/fa";
import { FaPhone, FaXTwitter } from "react-icons/fa6";
import { MdEmail, MdOutlineVerifiedUser, MdOutlinePlayCircle } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "../context/TranslationContext";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import LocationSearchWithRadius from "../location-search/LocationSearchWithRadius";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { webSettingsQueryDef, countriesQueryDef } from "@/lib/siteQueries";
import { setCustomPages } from "@/redux/slices/cacheSlice";
import UserDropDown from "../reusable-components/UserDropDown";
import WorkspaceRoleSwitcher from "../common/WorkspaceRoleSwitcher";
import { IoCaretDownSharp } from "react-icons/io5";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { canAccessRoleProgram } from "@/utils/roleExclusivity";
import { getHeaderStyleConfig } from "./headerStyleConfig";
import { MenuBadge, MenuIcon } from "./MenuBadgeAndIcon";
import {
  getHighlightStyleClasses,
  normalizeHeaderMenuItems,
  normalizeTopBarItems,
  resolveCustomPageRoute,
} from "@/utils/headerMenuUtils";
import { normalizeListingTypes } from "@/utils/listingTypes";

const LoginModal = dynamic(() => import("../modal/LoginModal"), { ssr: false });
const AreaConverter = dynamic(() => import("../area-converter/AreaConverter"), { ssr: false });
const MobileMenu = dynamic(() => import("./MobileMenu"), { ssr: false });
const VerticalReelsFeedModal = dynamic(() => import("../reels/VerticalReelsFeedModal"), { ssr: false });
const SCROLL_THRESHOLD = 50;

const Header = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const router = useRouter();
  const t = useTranslation();
  const { lang } = router?.query;

  // Redux's location slice is empty on server/first client render (pre-rehydration); useSSRSafeLocation returns {} until mounted to avoid a hydration mismatch (server "Select Location" vs client's persisted city/state/country).
  const userSelectedLocation = useSSRSafeLocation();

  const isUserLoggedIn = useAuthStatus();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showAreaConverter, setShowAreaConverter] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const isUserLocationSet =
    userSelectedLocation?.city !== "" &&
    userSelectedLocation?.state !== "" &&
    userSelectedLocation?.country !== "";
  // Derived directly from the SSR-safe location above — no local state/effect needed since userSelectedLocation already matches SSR on first render.
  const location = isUserLocationSet
    ? [
      userSelectedLocation?.city,
      userSelectedLocation?.state,
      userSelectedLocation?.country,
    ]
    : [];
  const [isLocationDialogOpen, setIsLocationDialogOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [isReelsOpen, setIsReelsOpen] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState("");

const activeLang = useActiveLocale();
  const activeCountry = useSelector((state) => state.CountrySettings?.active_country);
  const reduxCountries = useSelector((state) => state.CountrySettings?.countries?.data);
  const FcmToken = useSelector((state) => state.WebSetting?.fcmToken);
  const userData = useSelector((state) => state.User?.data);
  // Both queries start undefined identically on server and first client render, avoiding the redux-persist rehydration mismatch a direct Redux read would cause.
  const hasRehydrated = useHasRehydrated();
  const webSettingsQueryData = useQuery(webSettingsQueryDef()).data;
  const reduxWebSettings = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQueryData || (hasRehydrated ? reduxWebSettings : null);
  const [cachedHeaderStyle, setCachedHeaderStyle] = useState(null);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("s29_header_style");
      if (saved) setCachedHeaderStyle(saved);
    } catch {
      // ignore storage errors
    }
  }, []);
  useEffect(() => {
    const key = webSettingsQueryData?.web_header_style || (hasRehydrated ? reduxWebSettings?.web_header_style : null);
    if (key) {
      setCachedHeaderStyle(key);
      try {
        window.localStorage.setItem("s29_header_style", key);
      } catch {
        // ignore storage errors
      }
    }
  }, [webSettingsQueryData?.web_header_style, reduxWebSettings?.web_header_style, hasRehydrated]);
  const countries = useQuery(countriesQueryDef()).data || reduxCountries || [];
  // languages/defaultLang are also sourced from webSettingsQuery (see Layout.jsx's own dispatch) — reading them here directly instead of via Redux's LanguageSettings avoids the same rehydration mismatch.
  const languages = webSettings?.languages || [];
  const defaultLang = webSettings?.default_language;
  const currentLang = activeLang || defaultLang;
  const isStickyNavbar = webSettings?.sticky_navbar_enabled !== "0" && webSettings?.sticky_navbar_enabled !== false;
  const headerStyleKey = webSettings?.web_header_style || cachedHeaderStyle || "option_21";
  const headerCfg = useMemo(() => {
    const configured = getHeaderStyleConfig(headerStyleKey);
    const customBg = webSettings?.main_header_bg_color || webSettings?.header_background_color;
    if (customBg && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(customBg.trim())) {
      const hex = customBg.trim().replace(/^#/, "");
      const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
      const r = parseInt(full.slice(0, 2), 16);
      const g = parseInt(full.slice(2, 4), 16);
      const b = parseInt(full.slice(4, 6), 16);
      const isDark = (0.299 * r + 0.587 * g + 0.114 * b) < 160;
      return { ...configured, isDark };
    }
    return configured;
  }, [headerStyleKey, webSettings?.main_header_bg_color, webSettings?.header_background_color]);

  const handleHeaderSearchSubmit = (e) => {
    e.preventDefault();
    const q = headerSearchQuery.trim();
    dispatch(setLockedFilter(null));
    const target = getLocalizedHref("/properties");
    if (q) {
      router.push(`${target}${target.includes("?") ? "&" : "?"}search=${encodeURIComponent(q)}`);
    } else {
      router.push(target);
    }
  };


  const isAgent = userData?.become_agent_status === "approved" && userData?.is_agent === true;
  const isAgentRequestRejected = userData?.become_agent_status === "rejected";
  const isAgentRequestPending = userData?.become_agent_status === "pending";
  const isAgentNotApplied = userData?.become_agent_status === "not_applied";

  const isBuilder = userData?.become_builder_status === "approved" && (userData?.is_builder === true || Boolean(userData?.builder));
  const isBuilderRequestPending = userData?.become_builder_status === "pending";

  const isAgency = userData?.become_agency_status === "approved" && (userData?.is_agency === true || Boolean(userData?.agency));
  const isAgencyRequestPending = userData?.become_agency_status === "pending";
  const isBecomeAgentPage = router?.pathname === "/become-agent";
  const isArticleDetailsPage = router?.pathname?.startsWith("/article-details");
  const isListingDetailsPage =
    router?.pathname?.startsWith("/property-details") ||
    router?.pathname?.startsWith("/project-details");
  const isAgentOwnListingDetailsPage =
    router?.pathname?.startsWith("/agent/my-property") ||
    router?.pathname?.startsWith("/agent/my-project");
  const getLocalizedHref = (path) => {
    return buildLocalizedPath({
      href: path,
      lang: currentLang,
      countrySlug: activeCountry?.slug || router?.query?.country || "all",
      defaultLang: defaultLang || "en",
      mode: process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr",
      ...staticLocaleArgs(),
    });
  };

  const logoHref =
    isAgent && isAgentOwnListingDetailsPage
      ? getLocalizedHref("/agent/dashboard")
      : getLocalizedHref("/");
  const agentStatusButtonClass =
    "hidden m-2 xl:flex items-center gap-2 rounded-lg border brandBorder px-4 py-2 text-base font-medium brandColor max-h-14 justify-center hover:brandBg hover:text-white";
  const handleBecomeAgentClick = () => {
    if (userData) {
      router.push(getLocalizedHref("/become-agent"));
    } else {
      showLoginSwal("oops", "plzLoginFirstToBecomeAgent", () => {
        handleShowLogin()
      }, t)
    }
  }

  const agentStatusButton =
    (!userData || isAgentNotApplied) && !isBecomeAgentPage
      ? {
        icon: <MdOutlineVerifiedUser className="size-4" />,
        label: t("becomeAgent"),
        onClick: handleBecomeAgentClick,
        disabled: false,
      }
      : isAgentRequestPending && !isBecomeAgentPage
        ? {
          icon: <FaRegClock className="size-4" />,
          label: t("requestPending"),
          onClick: undefined,
          disabled: true,
        }
        : isAgentRequestRejected && !isBecomeAgentPage
          ? {
            icon: <FaExclamation className="size-4" />,
            label: t("requestRejected"),
            onClick: () => router?.push(getLocalizedHref("/become-agent")),
            disabled: false,
          }
          : null;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close navigation menus and language dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if the click is outside any dropdown menu
      const isInsideDropdown = event.target.closest('.dropdown-menu') ||
        event.target.closest('.dropdown-trigger');

      // Check if the click is outside the language dropdown
      const isInsideLangDropdown = event.target.closest('.language-dropdown');

      // Check if the click is outside the country dropdown
      const isInsideCountryDropdown = event.target.closest('.country-dropdown');

      if (!isInsideDropdown && openMenu) {
        setOpenMenu(null);
      }

      if (!isInsideLangDropdown && showLangDropdown) {
        setShowLangDropdown(false);
      }

      if (!isInsideCountryDropdown && showCountryDropdown) {
        setShowCountryDropdown(false);
      }
    };

    if (openMenu || showLangDropdown || showCountryDropdown) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [openMenu, showLangDropdown, showCountryDropdown]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      const shouldRefreshToken = Notification.permission === "granted" && !FcmToken;
      if (Notification.permission !== "default" && !shouldRefreshToken) return;

      const {
        registerServiceWorker,
        generateFCMToken,
        requestNotificationPermission,
      } = await import("@/firebase/messaging");

      if (Notification.permission === "default") {
        const permission = await requestNotificationPermission();
        if (permission === "granted") {
          const registration = await registerServiceWorker({ maxRetries: 3 });
          if (!registration) return;
          const token = await generateFCMToken(registration);
          if (token) setFCMToken(token);
        }
        return;
      }

      if (shouldRefreshToken) {
        const registration = await registerServiceWorker({ maxRetries: 3 });
        if (!registration) return;
        const token = await generateFCMToken(registration);
        if (token) setFCMToken(token);
      }
    }, 2000); // Delay to avoid prompting immediately on page load

    return () => window.clearTimeout(timeoutId);
  }, [FcmToken]);

  const handleShowLogin = () => {
    setShowLogin(true);
    setIsMenuOpen(false);
  };
  const handleShowAreaConverter = () => {
    setShowAreaConverter(true);
    setIsMenuOpen(false);
  };

  const getCustomPages = async ({ limit, offset }) => {
    try {
      const response = await getCustomPagesApi({ limit, offset });
      if (!response?.data) return null;
      dispatch(setCustomPages(response.data));
      return response.data;
    } catch (error) {
      console.error("Failed to fetch custom pages:", error);
      return null;
    }
  };
  const customPages = useQuery({
    queryKey: ["customPages", lang],
    queryFn: () => getCustomPages({ limit: "10", offset: "0" }),
    enabled: !!lang,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  // Dynamic header and top bar options
  const topBarEnabled = webSettings?.top_bar_enabled !== '0' && webSettings?.top_bar_enabled !== 0;
  const showTopBar = topBarEnabled && headerCfg.topBarMode !== "none";
  const topBarAudienceEnabled = webSettings?.top_bar_audience_links_enabled !== '0' && webSettings?.top_bar_audience_links_enabled !== 0;
  const topBarShowContact = webSettings?.top_bar_show_contact !== '0' && webSettings?.top_bar_show_contact !== 0;
  const topBarShowSocial = webSettings?.top_bar_show_social !== '0' && webSettings?.top_bar_show_social !== 0;
  const showLocationPicker = webSettings?.header_show_location_picker !== '0' && webSettings?.header_show_location_picker !== 0;
  const showReels = webSettings?.header_show_reels !== '0' && webSettings?.header_show_reels !== 0;
  const showPostPropertyBtn = webSettings?.header_show_post_property !== '0' && webSettings?.header_show_post_property !== 0;

  const topBarLinks = useMemo(() => {
    const resolveRoleKey = (item) => {
      const id = String(item?.id || '').toLowerCase();
      const route = String(item?.route || '').toLowerCase();
      if (id === 'tb_owners' || route.includes('/post-property') || route.includes('/owner')) return 'owner';
      if (id === 'tb_agents' || route.includes('/become-agent') || route.includes('/agent')) return 'agent';
      if (id === 'tb_builders' || route.includes('/become-builder') || route.includes('/builder') || route.includes('/developer')) return 'builder';
      if (id === 'tb_agencies' || route.includes('/become-agency') || route.includes('/agency')) return 'agency';
      return null;
    };

    const normalized = normalizeTopBarItems(webSettings?.top_bar_navigation_menu, {
      isUserLoggedIn,
      platform: "web",
    });
    const items = normalized && normalized.length > 0
      ? normalized
      : [
          { id: 'tb_buyers', title: 'For Buyers', route: '/properties?action=sell' },
          { id: 'tb_tenants', title: 'For Tenants', route: '/properties?action=rent' },
          { id: 'tb_owners', title: 'For Owners', route: '/post-property' },
          { id: 'tb_agents', title: 'For Agents', route: '/become-agent' },
          { id: 'tb_builders', title: 'For Builders', route: '/become-builder' },
          { id: 'tb_agencies', title: 'For Agencies', route: '/become-agency' },
          { id: 'tb_insights', title: 'Insights', route: '/articles' },
        ];

    return items.filter((item) => {
      const roleKey = resolveRoleKey(item);
      return !roleKey || canAccessRoleProgram(userData, roleKey);
    });
  }, [webSettings?.top_bar_navigation_menu, userData, isUserLoggedIn]);

  // Dynamic header menu from Admin settings
  const adminMenus = useMemo(() => {
    return normalizeHeaderMenuItems(webSettings?.header_navigation_menu, {
      isUserLoggedIn,
      platform: "web",
      customPages: customPages?.data || [],
    });
  }, [webSettings?.header_navigation_menu, isUserLoggedIn, customPages?.data]);

  const resolvedNavItems = useMemo(() => {
    const getDynamicMenuLinks = (existingLinks = []) => {
      if (!Array.isArray(webSettings?.listing_types) || webSettings.listing_types.length === 0) {
        return [];
      }
      const seenRoutes = new Set(
        existingLinks.map((link) => String(link?.route || '').toLowerCase()).filter(Boolean)
      );
      const activeTypes = normalizeListingTypes(webSettings.listing_types);
      const links = [];
      for (const lt of activeTypes) {
        if (!lt.show_in_menu) continue;
        const route = lt.slug === 'pg' ? '/pg-coliving' : `/properties?listing_type=${encodeURIComponent(lt.slug)}`;
        if (seenRoutes.has(route.toLowerCase())) continue;
        seenRoutes.add(route.toLowerCase());
        links.push({
          name: `listingType_${lt.slug}`,
          title: lt.name,
          route,
        });
      }
      return links;
    };

    if (Array.isArray(adminMenus) && adminMenus.length > 0) {
      const propertiesIdx = adminMenus.findIndex(
        (item) =>
          item?.type === 'dropdown' &&
          (String(item?.name || '').toLowerCase() === 'properties' ||
            String(item?.id || '').toLowerCase() === 'properties')
      );
      if (propertiesIdx === -1) return adminMenus;
      const existingAllLinks = adminMenus.flatMap((item) =>
        Array.isArray(item?.links) ? item.links : [item]
      );
      const dynamicMenuLinks = getDynamicMenuLinks(existingAllLinks);
      if (dynamicMenuLinks.length === 0) return adminMenus;
      return adminMenus.map((item, idx) =>
        idx === propertiesIdx
          ? { ...item, links: [...(item.links || []), ...dynamicMenuLinks] }
          : item
      );
    }

    const basePropertyLinks = [
      { name: 'allProperties', title: 'All Properties', route: '/properties' },
      { name: 'featuredProperties', title: 'Featured Properties', route: '/properties', filters: { flags: { promoted: 1 } } },
      { name: 'pgColiving', title: 'PG & Co-Living', route: '/pg-coliving' },
      { name: 'bankAuctions', title: 'Bank Auctions Hub', route: '/bank-auctions' },
      { name: 'rentAgreement', title: 'Digital Rent Agreement', route: '/rent-agreement' },
      { name: 'mostViewedProperties', title: 'Most Viewed Properties', route: '/properties', filters: { flags: { most_views: 1 } } },
      { name: 'propertiesByCities', title: 'Properties By Cities', route: '/properties', filters: { flags: { nearby: 1 } } },
    ];

    const dynamicMenuLinks = getDynamicMenuLinks(basePropertyLinks);

    // Default streamlined, spacious navigation fallback
    return [
      { id: 'home', name: 'home', title: 'Home', route: '/', type: 'link', is_active: true },
      {
        id: 'properties',
        name: 'properties',
        title: 'Properties',
        type: 'dropdown',
        is_active: true,
        links: [
          ...basePropertyLinks.slice(0, 3),
          ...dynamicMenuLinks,
          ...basePropertyLinks.slice(3),
        ]
      },
      {
        id: 'projects',
        name: 'projects',
        title: 'Projects',
        type: 'dropdown',
        is_active: true,
        links: [
          { name: 'allProjects', title: 'All Projects', route: '/projects' },
          { name: 'featuredProjects', title: 'Featured Projects', route: '/projects', filters: { flags: { promoted: 1 } } },
          { name: 'mostViewedProjects', title: 'Most Viewed Projects', route: '/projects', filters: { flags: { most_views: 1 } } },
          { name: 'mostFavouriteProjects', title: 'Most Favourite Projects', route: '/projects', filters: { flags: { most_liked: 1 } } },
        ]
      },
      {
        id: 'developers_agencies',
        name: 'developersAgencies',
        title: 'Developers & Agencies',
        type: 'dropdown',
        is_active: true,
        links: [
          { name: 'developers', title: 'Developers Directory', route: '/developers' },
          { name: 'agencies', title: 'Agencies Directory', route: '/agencies' },
        ]
      },
      {
        id: 'more',
        name: 'more',
        title: 'More',
        type: 'dropdown',
        columns: 2,
        is_active: true,
        links: [
          { name: 'marketplaceHub', title: 'Marketplace & Diligence Hub', route: '/marketplace', column_index: 1, row_group: 'Services & Tools' },
          { name: 'propertyIntelligence', title: 'Property Intelligence Hub', route: '/property-intelligence', column_index: 1, row_group: 'Services & Tools' },
          { name: 'homeServices', title: 'Home Services Marketplace', route: '/home-services', column_index: 1, row_group: 'Services & Tools' },
          { name: 'redevelopmentJv', title: 'Redevelopment & Land JV', route: '/redevelopment-jv', column_index: 1, row_group: 'Services & Tools' },
          { name: 'jantriRates', title: 'Jantri / Circle Rates', route: '/jantri-rates', column_index: 1, row_group: 'Services & Tools' },
          { name: 'taxTds', title: '1% TDS & CGDCR FSI', route: '/tax-tds', column_index: 1, row_group: 'Services & Tools' },
          { name: 'landLegal', title: 'Land & Revenue Legal', route: '/land-legal', column_index: 1, row_group: 'Services & Tools' },
          { name: 'groupBuy', title: 'Group-Buy Pools', route: '/group-buy', column_index: 1, row_group: 'Services & Tools' },
          { name: 'bankAuctions', title: 'Bank Auctions Hub', route: '/bank-auctions', column_index: 1, row_group: 'Services & Tools' },
          { name: 'rentAgreement', title: 'Digital Rent Agreement', route: '/rent-agreement', column_index: 1, row_group: 'Services & Tools' },
          { name: 'reraVerify', title: 'RERA Verification', route: '/rera-verify', column_index: 1, row_group: 'Services & Tools' },
          { name: 'calculators', title: 'EMI Calculators', route: '/calculators', column_index: 1, row_group: 'Services & Tools' },
          { name: 'myBookedHome', title: 'My Booked Home', route: '/my-booked-home', column_index: 1, row_group: 'Services & Tools' },
          { name: 'nriCorner', title: 'NRI Investment Corner', route: '/nri-corner', column_index: 2, row_group: 'Pages' },
          { name: 'aiFintechHub', title: 'AI & Fintech Hub', route: '/ai-fintech-hub', column_index: 2, row_group: 'Pages' },
          { name: 'globalProptechLab', title: 'Global PropTech Lab', route: '/global-proptech-lab', column_index: 2, row_group: 'Pages' },
          ...(!router?.asPath?.includes("/agent/") ? [{ name: 'areaConverter', title: 'Area Converter', route: '/area-converter', column_index: 2, row_group: 'Pages' }] : []),
          { name: 'subscriptionPlan', title: 'Subscription Plans', route: '/subscription-plan', column_index: 2, row_group: 'Pages' },
          { name: 'articles', title: 'Articles & Insights', route: '/articles', column_index: 2, row_group: 'Pages' },
          { name: 'faqs', title: 'FAQs', route: '/faqs', column_index: 2, row_group: 'Pages' },
          { name: 'aboutUs', title: 'About Us', route: '/about-us', column_index: 2, row_group: 'Pages' },
          { name: 'contactUs', title: 'Contact Us', route: '/contact-us', column_index: 2, row_group: 'Pages' },
          { name: 'termsAndConditions', title: 'Terms & Conditions', route: '/terms-and-conditions', column_index: 2, row_group: 'Pages' },
          { name: 'privacyPolicy', title: 'Privacy Policy', route: '/privacy-policy', column_index: 2, row_group: 'Pages' },
          ...(customPages?.data
            ?.map((page) => ({
              name: page?.translated_title || page?.title,
              title: page?.translated_title || page?.title,
              route: resolveCustomPageRoute(page),
              column_index: 2,
              row_group: 'Pages',
            }))
            .filter(
              (l) =>
                ![
                  '/jantri-rates',
                  '/nri-corner',
                  '/ai-fintech-hub',
                  '/global-proptech-lab',
                  '/area-converter',
                  '/subscription-plan',
                  '/articles',
                  '/all/articles',
                  '/faqs',
                  '/about-us',
                  '/contact-us',
                  '/terms-and-conditions',
                  '/privacy-policy',
                ].includes(l.route)
            ) || [])
        ]
      }
    ];
  }, [adminMenus, customPages?.data, router?.asPath, webSettings?.listing_types]);

  // Backward compatibility: dropdown menus array for MobileMenu legacy prop
  const dropdownMenus = useMemo(() => {
    return resolvedNavItems.filter(item => item.type === 'dropdown');
  }, [resolvedNavItems]);

  const handleLanguageChange = async (newLang) => {
    try {
      // Skip if already the current language
      if (newLang === currentLang) return;

      // Persist user language choice in cookie
      if (typeof window !== "undefined") {
        Cookies.set("language_code", newLang, { expires: 365, sameSite: "Lax", path: "/" });
      }

      // Fetch language data for the new language
      dispatch(setIsLanguageLoaded({ data: false }));

      const targetCountrySlug = activeCountry?.id ? (activeCountry.slug || "all") : (router?.query?.country || "all");
      const targetUrl = buildLanguageSwitchUrl(router, newLang, defaultLang || "en", targetCountrySlug);
      router.push(targetUrl);

      // Invalidate cached homepage sections & stories queries so fresh country-specific data is refetched
      queryClient.invalidateQueries({ queryKey: ['homepageSections'] });
      queryClient.invalidateQueries({ queryKey: ['homepagePropertySections'] });
      queryClient.invalidateQueries({ queryKey: ['homepageProjectSections'] });
      queryClient.invalidateQueries({ queryKey: ['homepageOtherSections'] });
      queryClient.invalidateQueries({ queryKey: ['homePageMap'] });
      queryClient.invalidateQueries({ queryKey: ['homePageCities'] });
      queryClient.invalidateQueries({ queryKey: ['homeAdBanners'] });
      queryClient.invalidateQueries({ queryKey: ['stories'] });

      if (isMenuOpen) {
        toggleMenu();
      }
    } catch (error) {
      console.error("Failed to change language:", error);
      toast.error(t("languageChangeError"));
    }
  };

  const handleCountryChange = async (newCountry) => {
    try {
      // Skip if already the current country
      if (newCountry.id === activeCountry?.id) return;

      dispatch(setActiveCountry({ data: newCountry }));
      if (newCountry?.id) {
        Cookies.set("country_id", String(newCountry.id), { expires: 365 });
      } else {
        Cookies.remove("country_id");
      }

      // Drop any client-set location on every country change — "All" falls back to the site's default lat/lng, a named country to its own center fetched below.
      if (userSelectedLocation?.isLocationSet) {
        dispatch(clearLocationAction());
      }

      const targetCountrySlug = newCountry?.id ? (newCountry.slug || "all") : "all";
      const targetLanguageCode = newCountry.language_code || currentLang || defaultLang || "en";

      if (typeof window !== "undefined") {
        Cookies.set("language_code", targetLanguageCode, { expires: 365, sameSite: "Lax", path: "/" });
      }
      dispatch(setIsLanguageLoaded({ data: false }));

      const targetUrl = buildLanguageSwitchUrl(router, targetLanguageCode, defaultLang || "en", targetCountrySlug);
      router.push(targetUrl);

      // Invalidate cached homepage sections & stories queries so fresh country-specific data is refetched
      queryClient.invalidateQueries({ queryKey: ['homepageSections'] });
      queryClient.invalidateQueries({ queryKey: ['homepagePropertySections'] });
      queryClient.invalidateQueries({ queryKey: ['homepageProjectSections'] });
      queryClient.invalidateQueries({ queryKey: ['homepageOtherSections'] });
      queryClient.invalidateQueries({ queryKey: ['homePageMap'] });
      queryClient.invalidateQueries({ queryKey: ['homePageCities'] });
      queryClient.invalidateQueries({ queryKey: ['homeAdBanners'] });
      queryClient.invalidateQueries({ queryKey: ['stories'] });

      if (isMenuOpen) {
        toggleMenu();
      }
    } catch (error) {
      console.error("Failed to change country:", error);
    }
  };

  const handleNavigateLinks = (e, link) => {
    e.preventDefault();
    dispatch(setLockedFilter(null));
    const targetPath = getLocalizedHref(link.route);
    const query = {};
    if (link.filters) {
      query.filters = encodeURIComponent(btoa(JSON.stringify(link.filters)));
    }
    const qs = new URLSearchParams(query).toString();
    router.push(qs ? `${targetPath}?${qs}` : targetPath);
  };

  const handleLogout = async () => {
    setIsMenuOpen(false);
    const { default: Swal } = await import("sweetalert2");
    Swal.fire({
      title: t("areYouSure"),
      text: t("youNotAbelToRevertThis"),
      icon: "warning",
      showCancelButton: true,
      customClass: {
        confirmButton: "Swal-confirm-buttons",
        cancelButton: "Swal-cancel-buttons",
      },
      confirmButtonText: t("yesLogout"),
      cancelButtonText: t("cancel"),
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const { default: FirebaseData } = await import("@/utils/Firebase");
          const { signOut } = FirebaseData();
          if (FcmToken) {
            const res = await beforeLogoutApi({ fcm_id: FcmToken });
            if (!res.error) {
              dispatch(logout());
              signOut();
              toast.success(t("logoutSuccess"));
            }
          } else {
            dispatch(logout());
            signOut();
            toast.success(t("logoutSuccess"));
          }
        } catch (error) {
          error;
        }
      }
    });
  };

  const handleMenuToggle = (menuName) => {
    setOpenMenu(openMenu === menuName ? null : menuName);
  };


  const countryTrigger = useRef(null);
  const languageTrigger = useRef(null);
  const optionClass = "block w-full text-start rounded-lg px-3 py-2 text-xs font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 hover:primaryColor transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary";

  const handleShowLanguageDropdown = () => {
    if (languages?.length <= 1) {
      return;
    }
    setShowLangDropdown(!showLangDropdown);
  };

  const handleShowCountryDropdown = () => {

    setShowCountryDropdown(!showCountryDropdown);
  };







  return (
    <>
      <div
        className={`flex flex-col w-full ${isStickyNavbar && isScrolled ? "fixed left-0 top-0 z-50 animate-headerSlideDown" : ""} ${headerCfg.outerWrapClass || ""}`}
      >
        {showTopBar && headerCfg.topBarMode === "tabbed" && (
          <div className={`bg-emerald-950 text-white text-xs px-4 border-b border-emerald-900 ${isStickyNavbar && isScrolled ? "hidden" : "hidden md:block"}`}>
            <div className="container flex items-center justify-between">
              <div className="flex items-center gap-1 pt-1.5">
                <Link href={getLocalizedHref("/properties")} prefetch={false} className="px-4 py-1.5 rounded-t-lg bg-white text-emerald-900 font-bold">{t("buy") || "Buy"}</Link>
                <Link href={`${getLocalizedHref("/properties")}?property_type=rent`} prefetch={false} className="px-4 py-1.5 rounded-t-lg text-emerald-200 hover:text-white transition">{t("rent") || "Rent"}</Link>
                <Link href={getLocalizedHref("/projects")} prefetch={false} className="px-4 py-1.5 rounded-t-lg text-emerald-200 hover:text-white transition">{t("projects") || "Projects"}</Link>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-emerald-200">
                {webSettings?.company_tel1 && <span>{webSettings.company_tel1}</span>}
                <GlobalCurrencySwitcher className="hidden lg:block" />
              </div>
            </div>
          </div>
        )}

        {showTopBar && headerCfg.topBarMode === "ticker" && (
          <div className={`bg-slate-950 text-emerald-300 text-xs py-1.5 px-4 border-b border-slate-800 ${isStickyNavbar && isScrolled ? "hidden" : "hidden md:block"}`}>
            <div className="container flex items-center justify-between">
              <span>✨ {webSettings?.company_name || "Square29"} — {t("verifiedProperties") || "Verified Properties & RERA Projects"}</span>
              <div className="flex items-center gap-3 text-slate-300">
                {webSettings?.company_email && <span>{webSettings.company_email}</span>}
                <GlobalCurrencySwitcher className="hidden lg:block" />
              </div>
            </div>
          </div>
        )}

        {showTopBar && (headerCfg.topBarMode === "default" || headerCfg.topBarMode === "dark") && (
          <div
            className={`${headerCfg.topBarMode === "dark" ? "bg-slate-900 text-slate-200" : "primaryBg text-white/95"} text-xs py-1.5 px-4 border-b border-white/10 transition-all ${isStickyNavbar && isScrolled ? "hidden" : "hidden md:block"}`}
            style={{
              backgroundColor: webSettings?.top_header_bg_color || webSettings?.top_bar_background_color || undefined,
              color: webSettings?.top_header_text_color || webSettings?.top_bar_text_color || undefined,
            }}
          >
            <div className="container px-3 md:px-2 lg:px-0">
              <div className="flex items-center justify-between gap-4">
                {topBarShowContact ? (
                  <div className="flex items-center gap-3 lg:gap-5">
                    {webSettings?.company_email && (
                      <Link
                        href={`mailto:${webSettings?.company_email}`}
                        className="flex items-center gap-2 text-xs font-medium text-white/90 hover:text-white transition-colors"
                      >
                        <MdEmail
                          className="rounded-full bg-white/15 p-1 text-white w-6 h-6 shrink-0"
                        />
                        <span className="truncate">{webSettings?.company_email}</span>
                      </Link>
                    )}
                    {webSettings?.company_tel1 && (
                      <Link
                        href={`tel:${webSettings?.company_tel1}`}
                        className="flex items-center gap-2 text-xs font-medium text-white/90 hover:text-white transition-colors"
                      >
                        <FaPhone
                          className="rounded-full bg-white/15 p-1 text-white w-6 h-6 shrink-0"
                        />
                        <span className="ltr-number">{webSettings?.company_tel1}</span>
                      </Link>
                    )}
                    {webSettings?.company_tel2 && (
                      <Link
                        href={`tel:${webSettings?.company_tel2}`}
                        className="flex items-center gap-2 text-xs font-medium text-white/90 hover:text-white transition-colors"
                      >
                        <FaPhone
                          className="rounded-full bg-white/15 p-1 text-white w-6 h-6 shrink-0"
                        />
                        <span className="ltr-number">{webSettings?.company_tel2}</span>
                      </Link>
                    )}
                  </div>
                ) : <div /> }
                <div className="flex items-center gap-3">

                  {/* Dynamic Top Bar Audience Links */}
                  {topBarAudienceEnabled && topBarLinks.length > 0 && (
                    <div className="hidden xl:flex items-center gap-2.5 text-xs font-medium text-white/90">
                      {topBarLinks.map((tbLink, idx) => (
                        <span key={tbLink.id || idx} className="flex items-center gap-2.5">
                          <Link
                            href={tbLink.route || '#'}
                            prefetch={false}
                            target={tbLink.open_new_tab ? '_blank' : undefined}
                            rel={tbLink.open_new_tab ? 'noopener noreferrer' : undefined}
                            className="inline-flex items-center gap-1 hover:text-white transition-colors"
                          >
                            <MenuIcon icon={tbLink.icon} className="text-xs" />
                            <span>{t(tbLink.id) && t(tbLink.id) !== tbLink.id ? t(tbLink.id) : tbLink.title}</span>
                          </Link>
                          {idx < topBarLinks.length - 1 && <span className="text-white/30">•</span>}
                        </span>
                      ))}
                    </div>
                  )}

                <div
                  className="relative country-dropdown hidden lg:block"
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && showCountryDropdown) {
                      setShowCountryDropdown(false);
                      countryTrigger.current?.focus();
                    }
                  }}
                  onBlur={(event) => {
                    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setShowCountryDropdown(false);
                  }}
                >
                  <button
                    ref={countryTrigger}
                    type="button"
                    onClick={handleShowCountryDropdown}
                    aria-expanded={showCountryDropdown}
                    className="flex items-center gap-1.5 text-xs font-medium rounded-full bg-white/15 hover:bg-white/25 border border-white/15 px-2.5 py-1 text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    {countries && activeCountry ? (activeCountry.id === null ? t("all") : activeCountry.name) : t("all")}
                    {countries?.length > 0 && <FaChevronDown size={10} className={`transition-transform duration-200 ${showCountryDropdown ? "rotate-180" : ""}`} />}
                  </button>

                  {showCountryDropdown && (
                    <div
                      className="absolute end-0 top-full z-[9999] mt-2 w-[160px] max-h-[60vh] overflow-y-auto px-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 py-1.5 shadow-xl text-slate-800 dark:text-slate-100"
                    >
                      <button
                        type="button"
                        key="all"
                        className={optionClass}
                        onClick={() => {
                          countryTrigger.current?.focus();
                          handleCountryChange({ id: null, name: t("all") });
                          setShowCountryDropdown(false);
                          setOpenMenu(null);
                        }}
                      >
                        {t("all")}
                      </button>
                      {countries?.map((country) => (
                        <button
                          type="button"
                          key={country.id}
                          className={optionClass}
                          onClick={() => {
                            countryTrigger.current?.focus();
                            handleCountryChange(country);

                            setShowCountryDropdown(false);
                            setOpenMenu(null);
                          }}
                        >
                          {country.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <GlobalCurrencySwitcher className="hidden lg:block" />

                <div
                  className="relative language-dropdown hidden lg:block"
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && showLangDropdown) {
                      setShowLangDropdown(false);
                      languageTrigger.current?.focus();
                    }
                  }}
                  onBlur={(event) => {
                    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setShowLangDropdown(false);
                  }}
                >
                  <button
                    ref={languageTrigger}
                    type="button"
                    onClick={handleShowLanguageDropdown}
                    aria-expanded={showLangDropdown}
                    className="flex items-center gap-1.5 text-xs font-medium rounded-full bg-white/15 hover:bg-white/25 border border-white/15 px-2.5 py-1 text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    {languages.find((lang) => lang.code === currentLang)
                      ?.name || t("language")}
                    {languages?.length > 1 && <FaChevronDown size={10} className={`transition-transform duration-200 ${showLangDropdown ? "rotate-180" : ""}`} />}
                  </button>

                  {showLangDropdown && (
                    <div
                      className="absolute end-0 top-full z-[9999] mt-2 w-[130px] max-h-[60vh] overflow-y-auto px-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 py-1.5 shadow-xl text-slate-800 dark:text-slate-100"
                    >
                      {languages.map((lang) => (
                        <button
                          type="button"
                          key={lang.code}
                          className={optionClass}
                          onClick={() => {
                            languageTrigger.current?.focus();
                            handleLanguageChange(lang.code);
                            setShowLangDropdown(false);
                            setOpenMenu(null); // Close any open navigation menus
                          }}
                        >
                          {lang.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {(webSettings?.facebook_id || webSettings?.twitter_id || webSettings?.instagram_id || webSettings?.youtube_id) && (
                  <>
                    <div className="h-4 border-e border-white/25 hidden lg:block"></div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium text-white/90">{t("followUs")}</span>
                      <div className="ms-1 flex items-center gap-1">
                        {webSettings?.facebook_id && (
                          <Link
                            href={webSettings.facebook_id}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors"
                            aria-label="FacebookSocialIcon"
                          >
                            <FaFacebookF className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {webSettings?.twitter_id && (
                          <Link
                            href={webSettings.twitter_id}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors"
                            aria-label="TwitterSocialIcon"
                          >
                            <FaXTwitter className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {webSettings?.instagram_id && (
                          <Link
                            href={webSettings.instagram_id}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors"
                            aria-label="InstagramSocialIcon"
                          >
                            <AiFillInstagram className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {webSettings?.youtube_id && (
                          <Link
                            href={webSettings.youtube_id}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors"
                            aria-label="YouTubeSocialIcon"
                          >
                            <FaYoutube className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        )}

        <header
          className={`relative z-50 w-full min-h-[64px] ${headerCfg.isDark ? "[&_button[aria-label=MobileMenuToggler]]:text-white [&_button[aria-label=MobileMenuToggler]:hover]:bg-white/15" : "[&_button[aria-label=MobileMenuToggler]]:text-slate-900 [&_button[aria-label=MobileMenuToggler]:hover]:bg-slate-900/10"} flex items-center transition-all duration-200 ${headerCfg.shellClass(isStickyNavbar && isScrolled)}`}
          style={{
            backgroundColor: webSettings?.main_header_bg_color || webSettings?.header_background_color || undefined,
            color: webSettings?.main_header_text_color || webSettings?.header_text_color || undefined,
            borderColor: webSettings?.main_header_border_color || undefined,
          }}
        >
          <div className="w-full max-w-[1640px] mx-auto px-3 xl:px-5 py-2">
            <div className="flex items-center justify-between gap-2">
              <div className={`flex items-center gap-2 shrink-0 ${headerCfg.isCenterLogo ? "xl:order-2" : ""}`}>
                <MobileMenu
                  isScrolled={isScrolled}
                  isMenuOpen={isMenuOpen}
                  toggleMenu={toggleMenu}
                  languages={languages}

                  menus={dropdownMenus}
                  navItems={resolvedNavItems}
                  activeCountry={activeCountry}
                  countries={countries}
                  handleCountryChange={handleCountryChange}

                  handleLanguageChange={handleLanguageChange}
                  handleShowLogin={handleShowLogin}
                  handleLogout={handleLogout}
                  handleShowAreaConverter={handleShowAreaConverter}
                />
                <Link href={logoHref} title="Home" className="shrink-0 block min-w-[112px] xl:min-w-[124px]" onClick={() => dispatch(setLockedFilter(null))}>
                  <ImageWithPlaceholder
                    src={
                      headerCfg.isDark
                        ? (webSettings?.web_footer_logo || WhiteLogo)
                        : (webSettings?.web_logo || Logo)
                    }
                    alt="logo"
                    width={176}
                    height={56}
                    className={`w-28 h-9 md:w-32 md:h-10 aspect-[176/56] object-contain ${headerCfg.isDark ? "brightness-0 invert" : ""}`}
                    priority={true}
                  />
                </Link>
                {showLocationPicker && (
                  <div className="relative shrink-0 hidden md:block">
                    <button
                      type="button"
                      onClick={() => setIsLocationDialogOpen(true)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-all ${headerCfg.locationPillClass}`}
                    >
                      <BiMapPin size={14} className="shrink-0" />
                      <span className="max-w-[90px] 3xl:max-w-[130px] truncate">
                        {location && location?.filter(Boolean)?.length > 0
                          ? location?.filter(Boolean)?.join(", ")
                          : t("selectLocation")}
                      </span>
                      <FaChevronDown size={10} className="opacity-70 shrink-0" />
                    </button>
                  </div>
                )}
                {headerCfg.showInlineSearch && (
                  <form onSubmit={handleHeaderSearchSubmit} className="hidden xl:flex items-center gap-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full px-3.5 py-1.5 w-60 focus-within:ring-2 focus-within:ring-primary/30 transition-all">
                    <input
                      type="text"
                      value={headerSearchQuery}
                      onChange={(e) => setHeaderSearchQuery(e.target.value)}
                      placeholder={t("search") || "Search city, project, ID..."}
                      className="bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none w-full"
                    />
                    <button type="submit" className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300">Go</button>
                  </form>
                )}
                {headerCfg.showCommandK && (
                  <form onSubmit={handleHeaderSearchSubmit} className="hidden xl:flex items-center justify-between gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 w-56">
                    <input
                      type="text"
                      value={headerSearchQuery}
                      onChange={(e) => setHeaderSearchQuery(e.target.value)}
                      placeholder={t("search") || "Quick Search..."}
                      className="bg-transparent text-xs text-slate-200 placeholder:text-slate-400 outline-none w-full"
                    />
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-slate-200 text-[10px] font-mono">⌘K</kbd>
                  </form>
                )}
              </div>

              <div className={`flex items-center gap-1.5 3xl:gap-2.5 shrink-0 ${headerCfg.isCenterLogo ? "xl:order-1 xl:flex-1" : ""}`}>
                <div className="xl:hidden">
                  {userData ?
                    (
                      <div className="relative xl:hidden dropdown-menu">
                        <button
                          type="button"
                          aria-expanded={openMenu === "user"}
                          aria-label={userData?.name || t("user")}
                          className="flex items-center gap-2 cursor-pointer dropdown-trigger rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleMenuToggle("user");
                          }}
                        >
                          {userData?.profile ? (
                            <ImageWithPlaceholder
                              src={userData?.profile}
                              alt={userData?.name}
                              width={44}
                              height={44}
                              className="rounded-full aspect-[44/44] h-11 w-11 border newBorderColor p-0.5"
                            />
                          ) : (
                            <div className="rounded-full aspect-[44/44] h-11 w-11 flex items-center justify-center bg-white text-primary text-xl font-bold uppercase border newBorderColor">
                              {(userData?.name)?.charAt(0) || t("user")}
                            </div>
                          )}
                          <IoCaretDownSharp className={`size-4 transition-transform duration-200 ${openMenu === "user" ? "rotate-180" : ""}`} />
                        </button>
                        {openMenu === "user" && (
                          <div className="absolute end-0 top-full z-20 mt-2">
                            <UserDropDown user={userData} handleLogout={handleLogout} handleLanguageChange={handleLanguageChange} onClose={() => handleMenuToggle(null)} />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2" >
                        <button
                          type="button"
                          onClick={handleShowLogin}
                          className={`rounded-full h-10 w-10 flex items-center justify-center border shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${headerCfg.isDark ? "bg-white/15 text-white border-white/30 hover:bg-white/25" : "primaryBg text-white border-transparent hover:opacity-90"}`}
                          aria-label="userLoginIcon"
                        >
                          <FaRegUserCircle size={24} />
                        </button>
                      </div>
                    )}
                </div>

                <ul className="hidden items-center gap-0.5 3xl:gap-1 xl:flex shrink-0">

                  {resolvedNavItems.map((item) => {
                    if (item.type === 'dropdown') {
                      const isSubActive = item?.links?.some(link => router.pathname.includes(link.route) && link.route !== '/');
                      const menuKey = item.name || item.id;
                      const translatedMenu = t(menuKey);
                      const menuLabel = (translatedMenu && translatedMenu !== menuKey) ? translatedMenu : (item.title || menuKey);

                      const highlightClass = getHighlightStyleClasses(item.highlight_style, {
                        isDark: headerCfg.isDark,
                        variant: "nav",
                      });

                      return (
                        <li key={menuKey} className="relative dropdown-menu flex flex-col items-center shrink-0">
                          <button
                            type="button"
                            aria-expanded={openMenu === menuKey}
                            className={`dropdown-trigger flex items-center gap-1 whitespace-nowrap text-xs 2xl:text-[13px] 3xl:text-sm font-medium !px-1.5 2xl:!px-2 3xl:!px-2.5 !py-1.5 ${
                              highlightClass || (isSubActive ? headerCfg.activeNavClass : headerCfg.navLinkClass)
                            }`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleMenuToggle(menuKey);
                            }}
                          >
                            <MenuIcon icon={item.icon} className="text-sm" />
                            <MenuBadge badge={item.badge} badgeColor={item.badge_color} />
                            <span>{menuLabel}</span>
                            <FaChevronDown
                              size={10}
                              className={`transition-transform duration-200 ${openMenu === menuKey ? 'rotate-180' : ''}`}
                            />
                          </button>

                          {openMenu === menuKey && (() => {
                            const cols = Math.max(1, Math.min(4, Number(item.columns) || 1));
                            const widthClass = cols === 4 ? "w-[860px]" : cols === 3 ? "w-[680px]" : cols === 2 ? "w-[560px]" : "w-[300px]";
                            const gridClass = cols === 4 ? "grid-cols-4" : cols === 3 ? "grid-cols-3" : cols === 2 ? "grid-cols-2" : "grid-cols-1";
                            const allLinks = item?.links || [];
                            const hasRowGroups = allLinks.some((l) => Boolean(l.row_group));

                            const renderLinkItem = (link) => {
                              const linkTitle = (t(link.name) && t(link.name) !== link.name) ? t(link.name) : (link.title || link.name);
                              const subtitleText = link.description ? String(link.description).trim() : "";
                              const hasIcon = Boolean(link.icon && String(link.icon).trim());
                              const linkHighlightClass = getHighlightStyleClasses(link.highlight_style, {
                                isDark: headerCfg.isDark,
                                variant: "dropdown_item",
                              });
                              const isCtaPrimary = link.highlight_style === "cta_primary";
                              return (
                                <li key={link.id || link.name || link.title}>
                                  <button
                                    type="button"
                                    className={`group flex w-full cursor-pointer ${subtitleText ? "items-start" : "items-center"} gap-2.5 p-2 text-start transition-all duration-150 ${
                                      linkHighlightClass || headerCfg.dropdownItemClass
                                    }`}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (link.open_new_tab || (link.route && link.route.startsWith('http'))) {
                                        window.open(link.route, '_blank', 'noopener,noreferrer');
                                      } else if (link.name === "areaConverter") {
                                        setShowAreaConverter(true);
                                      } else {
                                        handleNavigateLinks(e, link);
                                      }
                                      setOpenMenu(null);
                                    }}
                                  >
                                    {hasIcon && (
                                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0 transition-transform duration-150 group-hover:scale-105 ${isCtaPrimary ? "bg-white/20 text-white" : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"}`}>
                                        <MenuIcon icon={link.icon} />
                                      </span>
                                    )}
                                    <span className="min-w-0 flex-1">
                                      <span className="flex items-center gap-1.5 text-[13px] font-semibold leading-snug">
                                        <span className="truncate">{truncate(linkTitle, 32)}</span>
                                        <MenuBadge badge={link.badge} badgeColor={link.badge_color} />
                                      </span>
                                      {subtitleText && (
                                        <span className={`block text-[11px] truncate mt-0.5 ${isCtaPrimary ? "text-white/85" : "text-slate-500 dark:text-slate-400"}`}>
                                          {subtitleText}
                                        </span>
                                      )}
                                    </span>
                                  </button>
                                </li>
                              );
                            };

                            if (hasRowGroups) {
                              const rowCols = cols > 1 ? cols : 2;
                              const rowWidthClass = rowCols === 4 ? "w-[860px]" : rowCols === 3 ? "w-[680px]" : "w-[560px]";
                              const rowGridClass = rowCols === 4 ? "grid-cols-4" : rowCols === 3 ? "grid-cols-3" : "grid-cols-2";
                              const rowGroups = [];
                              const groupMap = new Map();
                              allLinks.forEach((link) => {
                                const groupName = link.row_group || '';
                                if (!groupMap.has(groupName)) {
                                  const group = { name: groupName, links: [] };
                                  groupMap.set(groupName, group);
                                  rowGroups.push(group);
                                }
                                groupMap.get(groupName).links.push(link);
                              });

                              return (
                                <div className={`dropdown-content absolute end-0 top-full z-30 mt-2.5 ${rowWidthClass} max-w-[92vw] p-3.5 ${headerCfg.dropdownClass}`}>
                                  <div className="space-y-3">
                                    {rowGroups.map((group, gIdx) => (
                                      <div
                                        key={group.name || gIdx}
                                        className={gIdx > 0 ? (headerCfg.isDark ? "border-t border-slate-800 pt-3" : "border-t border-slate-100 dark:border-slate-800 pt-3") : ""}
                                      >
                                        {group.name && (
                                          <div className="px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider primaryColor">
                                            {group.name}
                                          </div>
                                        )}
                                        <ul className={`grid ${rowGridClass} gap-1.5`}>
                                          {group.links.map(renderLinkItem)}
                                        </ul>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            }

                            const colBuckets = Array.from({ length: cols }, (_, idx) =>
                              allLinks.filter((l) => Math.min(cols, Math.max(1, Number(l.column_index) || 1)) === idx + 1)
                            );

                            return (
                              <div className={`dropdown-content absolute start-0 top-full z-30 mt-2.5 ${widthClass} max-w-[92vw] p-3.5 ${headerCfg.dropdownClass}`}>
                                <div className={`grid ${gridClass} gap-3`}>
                                  {colBuckets.map((colLinks, colIdx) => (
                                    <ul key={colIdx} className={`space-y-1 ${colIdx > 0 ? (headerCfg.isDark ? "border-s border-slate-800 ps-3" : "border-s border-slate-100 dark:border-slate-800 ps-3") : ""}`}>
                                      {colLinks.map(renderLinkItem)}
                                    </ul>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}
                        </li>
                      );
                    }

                    // Direct Link item
                    const isLinkActive = item.route === '/' 
                      ? router.pathname === '/' 
                      : router.pathname.includes(item.route);
                    const linkKey = item.name || item.id;
                    const translatedLink = t(linkKey);
                    const linkLabel = (translatedLink && translatedLink !== linkKey) ? translatedLink : (item.title || linkKey);

                    const highlightClass = getHighlightStyleClasses(item.highlight_style, {
                      isDark: headerCfg.isDark,
                      variant: "nav",
                    });

                    return (
                      <li key={item.id || linkKey} className="shrink-0">
                        <Link
                          href={item.route || '#'}
                          prefetch={false}
                          className={`flex items-center gap-1 whitespace-nowrap text-xs 2xl:text-[13px] 3xl:text-sm font-medium !px-1.5 2xl:!px-2 3xl:!px-2.5 !py-1.5 ${
                            highlightClass || (isLinkActive ? headerCfg.activeNavClass : headerCfg.navLinkClass)
                          }`}
                          onClick={() => dispatch(setLockedFilter(null))}
                          target={item.open_new_tab ? "_blank" : undefined}
                          rel={item.open_new_tab ? "noopener noreferrer" : undefined}
                        >
                          <MenuIcon icon={item.icon} className="text-sm" />
                          <MenuBadge badge={item.badge} badgeColor={item.badge_color} />
                          <span>{linkLabel}</span>
                        </Link>
                      </li>
                    );
                  })}

                </ul>

                {/* 9:16 Vertical Property Reels Button */}
                {showReels && (
                  <button
                    type="button"
                    onClick={() => setIsReelsOpen(true)}
                    className={`hidden xl:inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 3xl:px-3 py-1.5 text-xs font-bold shrink-0 transition-all shadow-sm hover:shadow active:scale-95 ${
                      headerCfg.isDark
                        ? "border-rose-400/30 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30"
                        : "border-rose-200/80 dark:border-rose-500/30 bg-rose-50/90 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-200"
                    }`}
                    title="Watch Property Shorts & Reels"
                  >
                    <MdOutlinePlayCircle className="size-4 shrink-0" />
                    <span>{t("Reels") || "Reels"}</span>
                  </button>
                )}

                {/* 99acres Post Property FREE Button */}
                {showPostPropertyBtn && (
                  <Link
                    href="/post-property"
                    prefetch={false}
                    title={t("postProperty")}
                    className="hidden md:inline-flex items-center gap-1 whitespace-nowrap px-2.5 3xl:px-3 py-1.5 rounded-lg border border-white bg-white hover:bg-blue-50 text-brand-dark text-xs font-semibold shadow-sm hover:shadow transition-all shrink-0"
                  >
                    <span aria-hidden="true">+</span>
                    <span>{t("postProperty")}</span>
                    <span className="hidden 3xl:inline bg-blue-50 text-blue-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      {t("free")}
                    </span>
                  </Link>
                )}

                {/* Workspace Role Switcher (Multi-Role RBAC) */}
                <div className="hidden md:flex items-center shrink-0">
                  <WorkspaceRoleSwitcher />
                </div>

                <div className={`hidden items-center gap-2 font-medium xl:flex shrink-0 ${headerCfg.actionWrapClass || ""}`}>
                  {userData === null ? (
                    <button
                      type="button"
                      className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-bold transition-all shadow-sm shrink-0 ${headerCfg.loginBtnClass}`}
                      onClick={handleShowLogin}
                    >
                      <FaRegUserCircle size={15} className="shrink-0" />
                      <span>{t("login")}/{t("register")}</span>
                    </button>
                  ) : (userData && userData?.name) ||
                    userData?.email ||
                    userData?.mobile ? (
                    <div className="relative dropdown-menu shrink-0">
                      <button
                        type="button"
                        aria-expanded={openMenu === "user"}
                        className={`dropdown-trigger flex items-center gap-1.5 bg-transparent p-0 text-xs 3xl:text-sm font-semibold transition-all shrink-0 ${headerCfg.isDark ? "text-white hover:text-emerald-300" : "hover:primaryColor text-slate-700 dark:text-slate-200"}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleMenuToggle("user");
                        }}
                      >
                        {userData?.profile ? (
                          <ImageWithPlaceholder
                            src={userData?.profile}
                            alt={userData?.name}
                            width={36}
                            height={36}
                            className="rounded-full aspect-square h-8 w-8 3xl:h-9 3xl:w-9 shrink-0 border newBorderColor p-0.5 object-cover"
                          />
                        ) : (
                          <div className="rounded-full aspect-square h-8 w-8 3xl:h-9 3xl:w-9 shrink-0 flex items-center justify-center primaryBg text-white text-sm 3xl:text-base font-bold uppercase border newBorderColor">
                            {(userData?.name)?.charAt(0) || t("user")}
                          </div>
                        )}
                        <span className="max-w-[90px] 3xl:max-w-[115px] truncate">
                          {userData?.name || t("welcomeUser")}
                        </span>
                        <FaChevronDown
                          size={10}
                          className={`shrink-0 transition-transform duration-200 ${openMenu === "user" ? 'rotate-180' : ''
                            }`}
                        />
                      </button>

                      {openMenu === "user" && (
                        <UserDropDown user={userData} handleLogout={handleLogout} handleLanguageChange={handleLanguageChange} onClose={() => handleMenuToggle(null)} />
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </header>
        {headerCfg.showCategoryRibbon && !(isStickyNavbar && isScrolled) && (
          <div className="bg-slate-50/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 px-4 py-2 hidden md:block">
            <div className="container flex items-center gap-2 overflow-x-auto no-scrollbar text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Link href={getLocalizedHref("/properties")} prefetch={false} className="px-3 py-1 rounded-full bg-emerald-600 text-white shrink-0 shadow-xs">{t("allProperties") || "All Properties"}</Link>
              <Link href={`${getLocalizedHref("/properties")}?property_type=sell`} prefetch={false} className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors shrink-0">{t("buy") || "Buy"}</Link>
              <Link href={`${getLocalizedHref("/properties")}?property_type=rent`} prefetch={false} className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors shrink-0">{t("rent") || "Rent"}</Link>
              <Link href={getLocalizedHref("/projects")} prefetch={false} className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors shrink-0">{t("projects") || "New Projects"}</Link>
              <Link href={getLocalizedHref("/properties-on-map")} prefetch={false} className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors shrink-0">{t("mapExplorer") || "Map Explorer"}</Link>
            </div>
          </div>
        )}
      </div>

      {showLogin && (
        <LoginModal showLogin={showLogin} setShowLogin={setShowLogin} />
      )}
      {showAreaConverter && (
        <AreaConverter
          isOpen={showAreaConverter}
          onClose={() => setShowAreaConverter(false)}
        />
      )}
      <LocationSearchWithRadius
        isOpen={isLocationDialogOpen}
        onClose={() => setIsLocationDialogOpen(false)}
      />
      <VerticalReelsFeedModal
        isOpen={isReelsOpen}
        onClose={() => setIsReelsOpen(false)}
        city={userSelectedLocation?.city || ''}
      />
    </>
  );
};

export default Header;