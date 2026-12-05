"use client";
import dynamic from "next/dynamic";
import { beforeLogoutApi, getCustomPagesApi } from "@/api/apiRoutes";
import Logo from "@/assets/logo.png";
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
import {
  registerServiceWorker,
  generateFCMToken,
  requestNotificationPermission,
} from "@/firebase/messaging";
import FirebaseData from "@/utils/Firebase";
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
import { BiMapPin, BiBuildingHouse } from "react-icons/bi";
import { FaChevronDown, FaExclamation, FaFacebookF, FaRegClock, FaRegUserCircle, FaYoutube } from "react-icons/fa";
import { FaPhone, FaXTwitter } from "react-icons/fa6";
import { MdEmail, MdOutlineVerifiedUser, MdOutlineHandshake, MdOutlinePlayCircle } from "react-icons/md";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";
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
import { getHeaderStyleConfig, getMenuItemMeta } from "./headerStyleConfig";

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
  const [showPartnerDropdown, setShowPartnerDropdown] = useState(false);
  const [isReelsOpen, setIsReelsOpen] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState("");

const activeLang = useActiveLocale();
  const activeCountry = useSelector((state) => state.CountrySettings?.active_country);
  const reduxCountries = useSelector((state) => state.CountrySettings?.countries?.data);
  const FcmToken = useSelector((state) => state.WebSetting?.fcmToken);
  const userData = useSelector((state) => state.User?.data);
  // Both queries start undefined identically on server and first client render, avoiding the redux-persist rehydration mismatch a direct Redux read would cause.
  const webSettings = useQuery(webSettingsQueryDef()).data;
  const countries = useQuery(countriesQueryDef()).data || reduxCountries || [];
  // languages/defaultLang are also sourced from webSettingsQuery (see Layout.jsx's own dispatch) — reading them here directly instead of via Redux's LanguageSettings avoids the same rehydration mismatch.
  const languages = webSettings?.languages || [];
  const defaultLang = webSettings?.default_language;
  const currentLang = activeLang || defaultLang;
  const isStickyNavbar = webSettings?.sticky_navbar_enabled !== "0" && webSettings?.sticky_navbar_enabled !== false;
  const headerStyleKey = webSettings?.web_header_style || "option_1";
  const headerCfg = useMemo(() => getHeaderStyleConfig(headerStyleKey), [headerStyleKey]);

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
  const { signOut } = FirebaseData();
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

      // Check if the click is outside the partner dropdown
      const isInsidePartnerDropdown = event.target.closest('.partner-dropdown');

      if (!isInsideDropdown && openMenu) {
        setOpenMenu(null);
      }

      if (!isInsideLangDropdown && showLangDropdown) {
        setShowLangDropdown(false);
      }

      if (!isInsideCountryDropdown && showCountryDropdown) {
        setShowCountryDropdown(false);
      }

      if (!isInsidePartnerDropdown && showPartnerDropdown) {
        setShowPartnerDropdown(false);
      }
    };

    if (openMenu || showLangDropdown || showCountryDropdown || showPartnerDropdown) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [openMenu, showLangDropdown, showCountryDropdown, showPartnerDropdown]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      const shouldRefreshToken = Notification.permission === "granted" && !FcmToken;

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
      dispatch(setCustomPages(response.data))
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
  const showPartnerDropdownBtn = webSettings?.header_show_partner_dropdown !== '0' && webSettings?.header_show_partner_dropdown !== 0;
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

    let raw = webSettings?.top_bar_navigation_menu;
    if (typeof raw === 'string') {
      try {
        raw = JSON.parse(raw);
      } catch (e) {
        raw = null;
      }
    }
    const items = Array.isArray(raw) && raw.length > 0
      ? raw.filter(item => item.is_active !== false && item.is_active !== 0 && item.is_active !== '0')
      : [
          { id: 'tb_buyers', title: 'For Buyers', route: '/properties?action=sell' },
          { id: 'tb_tenants', title: 'For Tenants', route: '/properties?action=rent' },
          { id: 'tb_owners', title: 'For Owners', route: '/post-property' },
          { id: 'tb_agents', title: 'For Agents', route: '/become-agent' },
          { id: 'tb_builders', title: 'For Builders', route: '/become-builder' },
          { id: 'tb_agencies', title: 'For Agencies', route: '/become-agency' },
          { id: 'tb_insights', title: 'Insights', route: '/all/articles' },
        ];

    return items.filter((item) => {
      const roleKey = resolveRoleKey(item);
      return !roleKey || canAccessRoleProgram(userData, roleKey);
    });
  }, [webSettings?.top_bar_navigation_menu, userData]);

  // Dynamic header menu from Admin settings
  const adminMenus = useMemo(() => {
    let raw = webSettings?.header_navigation_menu;
    if (typeof raw === 'string') {
      try {
        raw = JSON.parse(raw);
      } catch (e) {
        raw = null;
      }
    }
    return Array.isArray(raw) && raw.length > 0 ? raw : null;
  }, [webSettings?.header_navigation_menu]);

  const resolvedNavItems = useMemo(() => {
    if (Array.isArray(adminMenus) && adminMenus.length > 0) {
      return adminMenus
        .filter(item => item.is_active !== false)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        .map(item => {
          if (item.type === 'dropdown') {
            let links = (item.children || []).filter(sub => sub.is_active !== false).map(sub => ({
              id: sub.id || null,
              name: sub.id || sub.title,
              title: sub.title,
              route: sub.route,
              icon: sub.icon || null,
              column_index: Math.max(1, Math.min(4, Number(sub.column_index) || 1)),
              row_group: sub.row_group || null,
              open_new_tab: sub.open_new_tab || false,
              filters: sub.id === 'featured_projects' ? { flags: { promoted: 1 } }
                : sub.id === 'most_viewed_projects' ? { flags: { most_views: 1 } }
                : sub.id === 'most_favourite_projects' ? { flags: { most_liked: 1 } }
                : undefined
            }));

            // If this is the pages dropdown, append customPages if available
            if (item.id === 'pages' && customPages?.data?.length > 0) {
              const customPageLinks = customPages.data.map((page) => ({
                name: page?.translated_title || page?.title,
                title: page?.translated_title || page?.title,
                route: `/more-pages/${page?.slug_id}`,
              }));
              links = [...links, ...customPageLinks];
            }

            return {
              ...item,
              links
            };
          }
          return item;
        });
    }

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
          { name: 'allProperties', title: 'All Properties', route: '/properties' },
          { name: 'featuredProperties', title: 'Featured Properties', route: '/properties', filters: { flags: { promoted: 1 } } },
          { name: 'bankAuctions', title: 'Bank Auctions Hub', route: '/bank-auctions' },
          { name: 'rentAgreement', title: 'Digital Rent Agreement', route: '/rent-agreement' },
          { name: 'mostViewedProperties', title: 'Most Viewed Properties', route: '/properties', filters: { flags: { most_views: 1 } } },
          { name: 'propertiesByCities', title: 'Properties By Cities', route: '/properties', filters: { flags: { nearby: 1 } } },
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
        id: 'services_tools',
        name: 'servicesTools',
        title: 'Services & Tools',
        type: 'dropdown',
        is_active: true,
        links: [
          { name: 'reraVerify', title: 'RERA Verification', route: '/rera-verify' },
          { name: 'calculators', title: 'EMI Calculators', route: '/calculators' },
          { name: 'nriCorner', title: 'NRI Investment Corner', route: '/nri-corner' },
          { name: 'aiFintechHub', title: 'AI & Fintech Hub', route: '/ai-fintech-hub' },
          { name: 'globalProptechLab', title: 'Global PropTech Lab', route: '/global-proptech-lab' },
          ...(!router?.asPath?.includes("/agent/") ? [{ name: 'areaConverter', title: 'Area Converter', route: '/area-converter' }] : []),
        ]
      },
      {
        id: 'pages',
        name: 'pages',
        title: 'More Pages',
        type: 'dropdown',
        is_active: true,
        links: [
          { name: 'subscriptionPlan', title: 'Subscription Plans', route: '/subscription-plan' },
          { name: 'articles', title: 'Articles & Insights', route: '/all/articles' },
          { name: 'faqs', title: 'FAQs', route: '/faqs' },
          { name: 'aboutUs', title: 'About Us', route: '/about-us' },
          { name: 'contactUs', title: 'Contact Us', route: '/contact-us' },
          { name: 'termsAndConditions', title: 'Terms & Conditions', route: '/terms-and-conditions' },
          { name: 'privacyPolicy', title: 'Privacy Policy', route: '/privacy-policy' },
          ...(customPages?.data?.map((page) => ({
            name: page?.translated_title || page?.title,
            title: page?.translated_title || page?.title,
            route: `/more-pages/${page?.slug_id}`,
          })) || [])
        ]
      }
    ];
  }, [adminMenus, customPages?.data, router?.asPath]);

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
                <Link href={getLocalizedHref("/properties")} className="px-4 py-1.5 rounded-t-lg bg-white text-emerald-900 font-bold">{t("buy") || "Buy"}</Link>
                <Link href={`${getLocalizedHref("/properties")}?property_type=rent`} className="px-4 py-1.5 rounded-t-lg text-emerald-200 hover:text-white transition">{t("rent") || "Rent"}</Link>
                <Link href={getLocalizedHref("/projects")} className="px-4 py-1.5 rounded-t-lg text-emerald-200 hover:text-white transition">{t("projects") || "Projects"}</Link>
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
              backgroundColor: headerCfg.topBarMode === "dark" ? undefined : (webSettings?.top_bar_background_color || undefined),
              color: headerCfg.topBarMode === "dark" ? undefined : (webSettings?.top_bar_text_color || undefined),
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
                            target={tbLink.open_new_tab ? '_blank' : undefined}
                            className="hover:text-white transition-colors"
                          >
                            {t(tbLink.id) && t(tbLink.id) !== tbLink.id ? t(tbLink.id) : tbLink.title}
                          </Link>
                          {idx < topBarLinks.length - 1 && <span className="text-white/30">•</span>}
                        </span>
                      ))}
                    </div>
                  )}

                <div
                  className="relative country-dropdown hidden lg:block"
                  onClick={handleShowCountryDropdown}
                >
                  <button
                    type="button"
                    aria-expanded={showCountryDropdown}
                    className="flex items-center gap-1.5 text-xs font-medium rounded-full bg-white/15 hover:bg-white/25 border border-white/15 px-2.5 py-1 text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    {countries && activeCountry ? (activeCountry.id === null ? t("all") : activeCountry.name) : t("all")}
                    {countries?.length > 0 && <FaChevronDown size={10} className={`transition-transform duration-200 ${showCountryDropdown ? "rotate-180" : ""}`} />}
                  </button>

                  {showCountryDropdown && (
                    <div
                      className="absolute end-0 top-full z-[9999] mt-2 w-[160px] rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 py-1.5 shadow-xl text-slate-800 dark:text-slate-100"
                    >
                      <div
                        key="all"
                        className="mx-1.5 rounded-lg px-3 py-2 text-xs font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 hover:primaryColor transition-colors"
                        onClick={() => {
                          handleCountryChange({ id: null, name: t("all") });
                          setShowCountryDropdown(false);
                          setOpenMenu(null);
                        }}
                      >
                        {t("all")}
                      </div>
                      {countries?.map((country) => (
                        <div
                          key={country.id}
                          className="mx-1.5 rounded-lg px-3 py-2 text-xs font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 hover:primaryColor transition-colors"
                          onClick={() => {
                            handleCountryChange(country);

                            setShowCountryDropdown(false);
                            setOpenMenu(null);
                          }}
                        >
                          {country.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <GlobalCurrencySwitcher className="hidden lg:block" />

                <div
                  className="relative language-dropdown hidden lg:block"
                  onClick={handleShowLanguageDropdown}
                >
                  <button
                    type="button"
                    aria-expanded={showLangDropdown}
                    className="flex items-center gap-1.5 text-xs font-medium rounded-full bg-white/15 hover:bg-white/25 border border-white/15 px-2.5 py-1 text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    {languages.find((lang) => lang.code === currentLang)
                      ?.name || t("language")}
                    {languages?.length > 1 && <FaChevronDown size={10} className={`transition-transform duration-200 ${showLangDropdown ? "rotate-180" : ""}`} />}
                  </button>

                  {showLangDropdown && (
                    <div
                      className="absolute end-0 top-full z-[9999] mt-2 w-[130px] rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 py-1.5 shadow-xl text-slate-800 dark:text-slate-100"
                    >
                      {languages.map((lang) => (
                        <div
                          key={lang.code}
                          className="mx-1.5 rounded-lg px-3 py-2 text-xs font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 hover:primaryColor transition-colors"
                          onClick={() => {
                            handleLanguageChange(lang.code);
                            setShowLangDropdown(false);
                            setOpenMenu(null); // Close any open navigation menus
                          }}
                        >
                          {lang.name}
                        </div>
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
                            target="_blank"
                            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors"
                            aria-label="FacebookSocialIcon"
                          >
                            <FaFacebookF className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {webSettings?.twitter_id && (
                          <Link
                            href={webSettings.twitter_id}
                            target="_blank"
                            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors"
                            aria-label="TwitterSocialIcon"
                          >
                            <FaXTwitter className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {webSettings?.instagram_id && (
                          <Link
                            href={webSettings.instagram_id}
                            target="_blank"
                            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors"
                            aria-label="InstagramSocialIcon"
                          >
                            <AiFillInstagram className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {webSettings?.youtube_id && (
                          <Link
                            href={webSettings.youtube_id}
                            target="_blank"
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
          className={`relative z-50 w-full min-h-[76px] flex items-center transition-all duration-200 ${headerCfg.shellClass(isStickyNavbar && isScrolled)}`}
          style={{
            backgroundColor: (!headerCfg.isDark && !headerCfg.isBrandGradient && webSettings?.header_background_color) ? webSettings.header_background_color : undefined,
            color: (!headerCfg.isDark && !headerCfg.isBrandGradient && webSettings?.header_text_color) ? webSettings.header_text_color : undefined,
          }}
        >
          <div className="container px-3 py-2.5 w-full">
            <div className="flex items-center justify-between gap-3">
              <div className={`flex items-center gap-3 lg:gap-4 shrink-0 ${headerCfg.isCenterLogo ? "xl:order-2" : ""}`}>
                <Link href={logoHref} title="Home" className="shrink-0 block min-w-[130px] md:min-w-[164px]" onClick={() => dispatch(setLockedFilter(null))}>
                  <ImageWithPlaceholder
                    src={webSettings?.web_logo ? webSettings?.web_logo : Logo}
                    alt="logo"
                    width={176}
                    height={56}
                    className="md:w-40 md:h-12 w-32 h-10 aspect-[176/56] object-contain"
                    priority={true}
                  />
                </Link>
                {showLocationPicker && (
                  <div className="relative shrink-0 hidden md:block">
                    <button
                      type="button"
                      onClick={() => setIsLocationDialogOpen(true)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${headerCfg.locationPillClass}`}
                    >
                      <BiMapPin size={16} />
                      <span className="max-w-[130px] truncate">
                        {location && location?.filter(Boolean)?.length > 0
                          ? location?.filter(Boolean)?.join(", ")
                          : t("selectLocation")}
                      </span>
                      <FaChevronDown size={10} className="opacity-70" />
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

              <div className={`flex items-center gap-2.5 ${headerCfg.isCenterLogo ? "xl:order-1 xl:flex-1" : ""}`}>
                <div className="xl:hidden">
                  {userData ?
                    (
                      <div
                        className="flex items-center gap-2 relative cursor-pointer xl:hidden dropdown-trigger dropdown-menu"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleMenuToggle("user");
                        }}
                      > {userData?.profile ? (
                        <ImageWithPlaceholder
                          src={userData?.profile}
                          alt={userData?.name}
                          width={44}
                          height={44}
                          className="rounded-full aspect-[44/44] h-11 w-11 border newBorderColor p-0.5"
                        />
                      ) : (
                        <div className="rounded-full aspect-[44/44] h-11 w-11 flex items-center justify-center primaryBg text-white text-xl font-bold uppercase border newBorderColor">
                          {(userData?.name)?.charAt(0) || t("user")}
                        </div>
                      )}
                        <IoCaretDownSharp className={`size-4 transition-transform duration-200 ${openMenu === "user" ? "rotate-180" : ""}`} />
                        {openMenu === "user" && (
                          <div className="absolute end-0 top-full z-20 mt-2">
                            <UserDropDown user={userData} handleLogout={handleLogout} handleLanguageChange={handleLanguageChange} onClose={() => handleMenuToggle(null)} />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2" >
                        <button
                          onClick={handleShowLogin}
                          className="rounded-full h-10 w-10 flex items-center justify-center primaryBg text-white border shrink-0 hover:brandBg"
                          aria-label="userLoginIcon"
                        >
                          <FaRegUserCircle size={24} />
                        </button>
                      </div>
                    )}
                </div>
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

                <ul className="hidden items-center gap-1.5 xl:flex">

                  {resolvedNavItems.map((item) => {
                    if (item.type === 'dropdown') {
                      const isSubActive = item?.links?.some(link => router.pathname.includes(link.route) && link.route !== '/');
                      const menuKey = item.name || item.id;
                      const translatedMenu = t(menuKey);
                      const menuLabel = (translatedMenu && translatedMenu !== menuKey) ? translatedMenu : (item.title || menuKey);

                      return (
                        <li key={menuKey} className="relative dropdown-menu flex flex-col items-center">
                          <button
                            type="button"
                            aria-expanded={openMenu === menuKey}
                            className={`dropdown-trigger flex items-center gap-1.5 whitespace-nowrap text-sm font-medium ${isSubActive ? headerCfg.activeNavClass : headerCfg.navLinkClass}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleMenuToggle(menuKey);
                            }}
                          >
                            {item.icon && <span className="text-sm leading-none">{item.icon}</span>}
                            <span>{menuLabel}</span>
                            <FaChevronDown
                              size={10}
                              className={`transition-transform duration-200 ${openMenu === menuKey ? 'rotate-180' : ''}`}
                            />
                          </button>

                          {openMenu === menuKey && (() => {
                            const cols = Math.max(1, Math.min(4, Number(item.columns) || 1));
                            const widthClass = cols === 4 ? "w-[860px]" : cols === 3 ? "w-[680px]" : cols === 2 ? "w-[520px]" : "w-[300px]";
                            const gridClass = cols === 4 ? "grid-cols-4" : cols === 3 ? "grid-cols-3" : cols === 2 ? "grid-cols-2" : "grid-cols-1";
                            const colBuckets = Array.from({ length: cols }, (_, idx) =>
                              (item?.links || []).filter((l) => Math.min(cols, Math.max(1, Number(l.column_index) || 1)) === idx + 1)
                            );

                            return (
                              <div className={`dropdown-content absolute start-0 top-full z-30 mt-2.5 ${widthClass} max-w-[92vw] p-3.5 ${headerCfg.dropdownClass}`}>
                                <div className={`grid ${gridClass} gap-3`}>
                                  {colBuckets.map((colLinks, colIdx) => {
                                    let lastGroup = null;
                                    return (
                                      <ul key={colIdx} className={`space-y-1 ${colIdx > 0 ? (headerCfg.isDark ? "border-s border-slate-800 ps-3" : "border-s border-slate-100 dark:border-slate-800 ps-3") : ""}`}>
                                        {colLinks.map((link) => {
                                          const meta = getMenuItemMeta(link.id || link.name);
                                          const linkTitle = (t(link.name) && t(link.name) !== link.name) ? t(link.name) : (link.title || link.name);
                                          const showGroupHeading = link.row_group && link.row_group !== lastGroup;
                                          if (link.row_group) lastGroup = link.row_group;
                                          return (
                                            <li key={link.name || link.title}>
                                              {showGroupHeading && (
                                                <div className="px-2 pt-1 pb-1 text-[10px] font-extrabold uppercase tracking-wider primaryColor">
                                                  {link.row_group}
                                                </div>
                                              )}
                                              <button
                                                type="button"
                                                className={`group flex w-full cursor-pointer items-start gap-2.5 p-2 text-start transition-all duration-150 ${headerCfg.dropdownItemClass}`}
                                                onClick={(e) => {
                                                  e.preventDefault();
                                                  e.stopPropagation();
                                                  if (link.open_new_tab || (link.route && link.route.startsWith('http'))) {
                                                    window.open(link.route, '_blank');
                                                  } else if (link.name === "areaConverter") {
                                                    setShowAreaConverter(true);
                                                  } else {
                                                    handleNavigateLinks(e, link);
                                                  }
                                                  setOpenMenu(null);
                                                }}
                                              >
                                                <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0 transition-transform duration-150 group-hover:scale-105 ${meta.tint}`}>
                                                  {link.icon || meta.icon}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                  <span className="block text-[13px] font-semibold leading-snug">
                                                    {truncate(linkTitle, 32)}
                                                  </span>
                                                  {meta.subtitle && (
                                                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                                      {meta.subtitle}
                                                    </span>
                                                  )}
                                                </span>
                                              </button>
                                            </li>
                                          );
                                        })}
                                      </ul>
                                    );
                                  })}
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

                    return (
                      <li key={item.id}>
                        <Link
                          href={item.route}
                          className={`flex items-center gap-1.5 whitespace-nowrap text-sm font-medium ${isLinkActive ? headerCfg.activeNavClass : headerCfg.navLinkClass}`}
                          onClick={() => dispatch(setLockedFilter(null))}
                          target={item.open_new_tab ? "_blank" : undefined}
                        >
                          {item.icon && <span className="text-sm leading-none">{item.icon}</span>}
                          {item.badge && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                              item.badge_color === 'indigo' ? 'text-indigo-700 bg-indigo-50 border-indigo-200' :
                              item.badge_color === 'amber' ? 'text-amber-700 bg-amber-50 border-amber-200' :
                              item.badge_color === 'purple' ? 'text-purple-700 bg-purple-50 border-purple-200' :
                              item.badge_color === 'rose' ? 'text-rose-700 bg-rose-50 border-rose-200' :
                              'text-emerald-700 bg-emerald-50 border-emerald-200'
                            }`}>
                              {item.badge}
                            </span>
                          )}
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
                    className={`hidden xl:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold transition-all shadow-sm hover:shadow active:scale-95 ${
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

                {/* Partner with Us Dropdown (1 Account = 1 Exclusive Access) */}
                {showPartnerDropdownBtn &&
                  (canAccessRoleProgram(userData, "agent") ||
                    canAccessRoleProgram(userData, "builder") ||
                    canAccessRoleProgram(userData, "agency")) && (
                <div className="relative partner-dropdown hidden xl:block">
                  <button
                    type="button"
                    aria-expanded={showPartnerDropdown}
                    onClick={() => setShowPartnerDropdown((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-all shadow-sm hover:shadow ${
                      headerCfg.isDark
                        ? "border-white/25 bg-white/10 hover:bg-white/20 text-white"
                        : "primaryBorderColor primaryBgLight dark:bg-primary/15 primaryColor hover:opacity-90"
                    }`}
                    title={t("partnerWithUs") || "Partner with Us"}
                  >
                    <MdOutlineHandshake className={`size-4 shrink-0 ${headerCfg.isDark ? "text-white" : "primaryColor"}`} />
                    <span>{t("partnerWithUs") || "Partner with Us"}</span>
                    <FaChevronDown className={`size-2.5 transition-transform duration-200 ${showPartnerDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {showPartnerDropdown && (
                    <div className="absolute end-0 top-full mt-2.5 w-72 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-2 shadow-2xl z-[9999]">
                      <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {t("growWithUs") || "Grow Your Real Estate Business"}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          Select your professional partnership program
                        </p>
                      </div>

                      {/* Become an Agent */}
                      {canAccessRoleProgram(userData, "agent") && (
                      <Link
                        href={getLocalizedHref("/become-agent")}
                        onClick={() => setShowPartnerDropdown(false)}
                        className="group flex items-start gap-3 rounded-xl p-2.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                      >
                        <div className="size-9 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <MdOutlineVerifiedUser className="size-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                              {t("becomeAgent") || "Become an Agent"}
                            </span>
                            {isAgent && (
                              <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded-full">
                                Active
                              </span>
                            )}
                            {isAgentRequestPending && (
                              <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded-full">
                                Pending
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                            List properties & receive direct buyer inquiries
                          </p>
                        </div>
                      </Link>
                      )}

                      {/* Become a Builder */}
                      {canAccessRoleProgram(userData, "builder") && (
                      <Link
                        href={getLocalizedHref("/become-builder")}
                        onClick={() => setShowPartnerDropdown(false)}
                        className="group flex items-start gap-3 rounded-xl p-2.5 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                      >
                        <div className="size-9 rounded-xl bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <BiBuildingHouse className="size-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                              {t("becomeBuilder") || "Become a Builder"}
                            </span>
                            {isBuilder && (
                              <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded-full">
                                Active
                              </span>
                            )}
                            {isBuilderRequestPending && (
                              <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded-full">
                                Pending
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                            Showcase projects, towers & inventory matrix
                          </p>
                        </div>
                      </Link>
                      )}

                      {/* Become an Agency */}
                      {canAccessRoleProgram(userData, "agency") && (
                      <Link
                        href={getLocalizedHref("/become-agency")}
                        onClick={() => setShowPartnerDropdown(false)}
                        className="group flex items-start gap-3 rounded-xl p-2.5 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                      >
                        <div className="size-9 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                          <HiOutlineOfficeBuilding className="size-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-purple-700 dark:group-hover:text-purple-300">
                              {t("becomeAgency") || "Become an Agency"}
                            </span>
                            {isAgency && (
                              <span className="text-[10px] font-bold bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded-full">
                                Active
                              </span>
                            )}
                            {isAgencyRequestPending && (
                              <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded-full">
                                Pending
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                            Manage agent teams & collective brokerage listings
                          </p>
                        </div>
                      </Link>
                      )}
                    </div>
                  )}
                </div>
                )}

                {/* 99acres Post Property FREE Button */}
                {showPostPropertyBtn && (
                  <Link
                    href="/post-property"
                    className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 rounded-full border border-emerald-600/80 dark:border-emerald-500/60 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-slate-800 dark:text-slate-100 text-xs font-semibold shadow-sm hover:shadow transition-all"
                  >
                    <span>{t("postProperty")}</span>
                    <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      {t("free")}
                    </span>
                  </Link>
                )}

                {/* Workspace Role Switcher (Multi-Role RBAC) */}
                <div className="hidden md:flex items-center">
                  <WorkspaceRoleSwitcher />
                </div>

                <div className={`hidden items-center gap-3 font-medium xl:flex ${headerCfg.actionWrapClass || ""}`}>
                  {userData === null ? (
                    <button
                      type="button"
                      className={`flex items-center gap-2 whitespace-nowrap px-4 py-2 text-xs font-bold transition-all shadow-sm ${headerCfg.loginBtnClass}`}
                      onClick={handleShowLogin}
                    >
                      <FaRegUserCircle size={15} className="shrink-0" />
                      <span>{t("login")}/{t("register")}</span>
                    </button>
                  ) : (userData && userData?.name) ||
                    userData?.email ||
                    userData?.mobile ? (
                    <div className="relative dropdown-menu">
                      <button
                        type="button"
                        aria-expanded={openMenu === "user"}
                        className={`dropdown-trigger flex w-max items-center gap-1.5 bg-transparent p-0 text-sm font-semibold transition-all ${headerCfg.isDark ? "text-white hover:text-emerald-300" : "hover:primaryColor text-slate-700 dark:text-slate-200"}`}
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
                            width={40}
                            height={40}
                            className="rounded-full aspect-square h-10 w-10 border newBorderColor p-0.5 object-cover"
                          />
                        ) : (
                          <div className="rounded-full aspect-square h-10 w-10 flex items-center justify-center primaryBg text-white text-base font-bold uppercase border newBorderColor">
                            {(userData?.name)?.charAt(0) || t("user")}
                          </div>
                        )}
                        <span>
                          {userData?.name
                            ? truncate(userData?.name, 15)
                            : t("welcomeUser")}
                        </span>
                        <FaChevronDown
                          size={10}
                          className={`transition-transform duration-200 ${openMenu === "user" ? 'rotate-180' : ''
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
              <Link href={getLocalizedHref("/properties")} className="px-3 py-1 rounded-full bg-emerald-600 text-white shrink-0 shadow-xs">{t("allProperties") || "All Properties"}</Link>
              <Link href={`${getLocalizedHref("/properties")}?property_type=sell`} className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors shrink-0">{t("buy") || "Buy"}</Link>
              <Link href={`${getLocalizedHref("/properties")}?property_type=rent`} className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors shrink-0">{t("rent") || "Rent"}</Link>
              <Link href={getLocalizedHref("/projects")} className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors shrink-0">{t("projects") || "New Projects"}</Link>
              <Link href={getLocalizedHref("/properties-on-map")} className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors shrink-0">{t("mapExplorer") || "Map Explorer"}</Link>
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