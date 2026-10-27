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
<<<<<<< HEAD
import Cookies from "js-cookie";

=======
import { clearLocationAction } from "@/redux/slices/locationSlice";
>>>>>>> stage/pre-merge-working-tree
import {
  registerServiceWorker,
  generateFCMToken,
  requestNotificationPermission,
} from "@/firebase/messaging";
import FirebaseData from "@/utils/Firebase";
import { showLoginSwal, truncate } from "@/utils/helperFunction";
import Link from "next/link";
import Cookies from "js-cookie";
import { useRouter } from "next/router";
<<<<<<< HEAD
import { useEffect, useMemo, useRef, useState } from "react";
=======
import { useEffect, useState } from "react";
>>>>>>> stage/pre-merge-working-tree
import toast from "react-hot-toast";
import { AiFillInstagram } from "react-icons/ai";
import { BiMapPin } from "react-icons/bi";
import { FaChevronDown, FaExclamation, FaFacebookF, FaRegClock, FaRegUserCircle, FaYoutube } from "react-icons/fa";
import { FaPhone, FaXTwitter } from "react-icons/fa6";
import { MdEmail, MdOutlineVerifiedUser } from "react-icons/md";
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

const LoginModal = dynamic(() => import("../modal/LoginModal"), { ssr: false });
const AreaConverter = dynamic(() => import("../area-converter/AreaConverter"), { ssr: false });
const MobileMenu = dynamic(() => import("./MobileMenu"), { ssr: false });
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

<<<<<<< HEAD
  const activeCountry = useSelector((state) => state.CountrySettings?.active_country);
  const countries = useSelector((state) => state.CountrySettings?.countries) || [];
  const languages = useSelector((state) => state.LanguageSettings?.languages);
  const defaultLang = useSelector((state) => state.LanguageSettings?.default_language);
  const activeLang = useSelector((state) => state.LanguageSettings?.active_language);
  const currentLang = activeLang || defaultLang;
  const userData = useSelector((state) => state.User?.data);
=======
  const activeLang = useActiveLocale();
  const activeCountry = useSelector((state) => state.CountrySettings?.active_country);
  // Gated on hasRehydrated — User is a redux-persist slice, so a direct read would be null on server/first render then flip true on REHYDRATE, causing a hydration mismatch (same class as webSettings above).
  const hasRehydrated = useHasRehydrated();
  const rawUserData = useSelector((state) => state.User?.data);
  const userData = hasRehydrated ? rawUserData : null;
>>>>>>> stage/pre-merge-working-tree
  const FcmToken = useSelector((state) => state.WebSetting?.fcmToken);
  // Both queries start undefined identically on server and first client render, avoiding the redux-persist rehydration mismatch a direct Redux read would cause.
  const webSettings = useQuery(webSettingsQueryDef()).data;
  const countries = useQuery(countriesQueryDef()).data;
  // languages/defaultLang are also sourced from webSettingsQuery (see Layout.jsx's own dispatch) — reading them here directly instead of via Redux's LanguageSettings avoids the same rehydration mismatch.
  const languages = webSettings?.languages || [];
  const defaultLang = webSettings?.default_language;
  const currentLang = activeLang || defaultLang;


  const isAgent = userData?.become_agent_status === "approved" && userData?.is_agent === true;
  const isAgentRequestRejected = userData?.become_agent_status === "rejected";
  const isAgentRequestPending = userData?.become_agent_status === "pending";
  const isAgentNotApplied = userData?.become_agent_status === "not_applied";
  const isBecomeAgentPage = router?.pathname === "/become-agent";
  const isArticleDetailsPage = router?.pathname?.startsWith("/article-details");
  const isListingDetailsPage =
    router?.pathname?.startsWith("/property-details") ||
    router?.pathname?.startsWith("/project-details");
  const isAgentOwnListingDetailsPage =
    router?.pathname?.startsWith("/agent/my-property") ||
    router?.pathname?.startsWith("/agent/my-project");
  const logoHref =
    isAgent && isAgentOwnListingDetailsPage
      ? `/agent/dashboard?lang=${lang || "en"}`
      : `/?lang=${lang || "en"}`;
  const { signOut } = FirebaseData();
  const agentStatusButtonClass =
    "hidden m-2 xl:flex items-center gap-2 rounded-lg border brandBorder px-4 py-2 text-base font-medium brandColor max-h-14 justify-center hover:brandBg hover:text-white";
  const handleBecomeAgentClick = () => {
    if (userData) {
      router.push(`/become-agent?lang=${currentLang}`);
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
            onClick: () => router?.push(`/become-agent?lang=${currentLang}`),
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

  // Dynamic header menu from Admin settings
  const adminMenus = webSettings?.header_navigation_menu;

  const resolvedNavItems = useMemo(() => {
    if (Array.isArray(adminMenus) && adminMenus.length > 0) {
      return adminMenus
        .filter(item => item.is_active !== false)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        .map(item => {
          if (item.type === 'dropdown') {
            let links = (item.children || []).filter(sub => sub.is_active !== false).map(sub => ({
              name: sub.id || sub.title,
              title: sub.title,
              route: sub.route,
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

    // Default static navigation fallback
    return [
      { id: 'home', name: 'home', title: 'Home', route: '/', type: 'link', is_active: true },
      { id: 'rera_verify', name: 'reraVerify', title: 'RERA Verify', route: '/rera-verify', badge: 'RERA', badge_color: 'emerald', type: 'link', is_active: true },
      { id: 'calculators', name: 'calculators', title: 'Calculators', route: '/calculators', badge: 'EMI', badge_color: 'indigo', type: 'link', is_active: true },
      { id: 'developers', name: 'developers', title: 'Developers', route: '/developer/sobha-limited', badge: 'DEV', badge_color: 'amber', type: 'link', is_active: true },
      { id: 'agencies', name: 'agencies', title: 'Agencies', route: '/agencies/apex-realty', badge: 'AGENCY', badge_color: 'purple', type: 'link', is_active: true },
      {
        id: 'properties',
        name: 'properties',
        title: 'Properties',
        type: 'dropdown',
        is_active: true,
        links: [
          { name: 'allProperties', title: 'All Properties', route: '/properties' },
          { name: 'featuredProperties', title: 'Featured Properties', route: '/properties/featured-properties' },
          { name: 'mostViewedProperties', title: 'Most Viewed Properties', route: '/properties/most-viewed-properties' },
          { name: 'mostFavouriteProperties', title: 'Most Favourite Properties', route: '/properties/most-favourite-properties' },
          { name: 'propertiesByCities', title: 'Properties By Cities', route: '/properties/properties-nearby-city' },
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
          { name: 'featuredProjects', title: 'Featured Projects', route: '/projects/featured-projects', filters: { flags: { promoted: 1 } } },
          { name: 'mostViewedProjects', title: 'Most Viewed Projects', route: '/projects/most-viewed-projects', filters: { flags: { most_views: 1 } } },
          { name: 'mostFavouriteProjects', title: 'Most Favourite Projects', route: '/projects/most-favourite-projects', filters: { flags: { most_liked: 1 } } },
        ]
      },
      {
        id: 'pages',
        name: 'pages',
        title: 'Pages',
        type: 'dropdown',
        is_active: true,
        links: [
          { name: 'subscriptionPlan', title: 'Subscription Plan', route: '/subscription-plan' },
          { name: 'articles', title: 'Articles', route: '/all/articles' },
          { name: 'faqs', title: 'FAQs', route: '/faqs' },
          { name: 'calculators', title: 'Calculators', route: '/calculators' },
          { name: 'reraVerify', title: 'RERA Verify', route: '/rera-verify' },
          ...(!router?.asPath?.includes("/agent/") ? [{ name: 'areaConverter', title: 'Area Converter', route: '/area-converter' }] : []),
          { name: 'termsAndConditions', title: 'Terms & Conditions', route: '/terms-and-conditions' },
          { name: 'privacyPolicy', title: 'Privacy Policy', route: '/privacy-policy' },
          { name: 'aboutUs', title: 'About Us', route: '/about-us' },
          { name: 'contactUs', title: 'Contact Us', route: '/contact-us' },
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
      // Update URL with new language query parameter
      const currentQuery = { ...router.query };
      currentQuery.lang = newLang;

      // Use router.push to update the language query param
      router.push(
        {
          pathname: router.pathname,
          query: currentQuery,
        },
        undefined,
        { shallow: true }
      );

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

      // Drive language switch in the same batch as the dispatches above — flips isLanguageLoaded false immediately so gated homepage queries stay paused for the whole country+language transition instead of firing once on the stale language. A named country drives its mapped language; "All" (or no mapping) falls back to the site default.
      const targetLanguageCode = newCountry.language_code || defaultLang;
      if (targetLanguageCode) {
        handleLanguageChange(targetLanguageCode);
      }

      // newCountry already carries its center lat/lng from get-countries (server-geocoded on admin add) — no client-side lookup needed.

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
    const query = { lang: router.query.lang || currentLang };
    if (link.filters) {
      query.filters = encodeURIComponent(btoa(JSON.stringify(link.filters)));
    }
    router.push({
      pathname: link.route,
      query,
    });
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
<<<<<<< HEAD
    setShowCountryDropdown(!showCountryDropdown);
  };

  const handleCountryChange = async (newCountry) => {
    if (newCountry.id === activeCountry?.id) return;
    dispatch(setActiveCountry({ data: newCountry }));
    if (newCountry?.id) {
      Cookies.set("country_id", String(newCountry.id), { expires: 365 });
    } else {
      Cookies.remove("country_id");
    }
    // Invalidate cached homepage sections & stories queries so fresh country-specific data is refetched
    queryClient.invalidateQueries({ queryKey: ['homepageSections'] });
    queryClient.invalidateQueries({ queryKey: ['homepagePropertySections'] });
    queryClient.invalidateQueries({ queryKey: ['homepageProjectSections'] });
    queryClient.invalidateQueries({ queryKey: ['homepageOtherSections'] });
    queryClient.invalidateQueries({ queryKey: ['homePageMap'] });
    queryClient.invalidateQueries({ queryKey: ['homePageCities'] });
    queryClient.invalidateQueries({ queryKey: ['homeAdBanners'] });
    queryClient.invalidateQueries({ queryKey: ['stories'] });
  };



=======
    if (countries?.length <= 1) {
      return;
    }
    setShowCountryDropdown(!showCountryDropdown);
  };
>>>>>>> stage/pre-merge-working-tree

  return (
    <>
      <div
        className={`flex flex-col w-full ${isScrolled ? "h-20 bg-white shadow-md fixed left-0 top-0 z-50 animate-headerSlideDown" : "h-20 md:h-32"}`}
      >
        <div className={`primaryBg h-12 p-2 text-white ${isScrolled ? "hidden" : "hidden md:block"}`}>
          <div className="container h-8 px-3 md:px-2 lg:px-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 lg:gap-4">
                {webSettings?.company_email && (
                  <Link
                    href={`mailto:${webSettings?.company_email}`}
                    className="flex items-center gap-1.5 lg:gap-2 text-xs lg:text-sm"
                  >
                    <MdEmail
                      className="rounded-full bg-[#FFFFFF3D] p-0.5 lg:p-1 text-white w-5 h-5 lg:w-[26px] lg:h-[26px]"
                    />
                    {webSettings?.company_email}
                  </Link>
                )}
                {webSettings?.company_tel1 && (
                  <Link
                    href={`tel:${webSettings?.company_tel1}`}
                    className="flex items-center gap-1.5 lg:gap-2 text-xs lg:text-sm"
                  >
                    <FaPhone
                      className="rounded-full bg-[#FFFFFF3D] p-0.5 lg:p-1 text-white w-5 h-5 lg:w-[26px] lg:h-[26px]"
                    />
                    <span className="ltr-number">{webSettings?.company_tel1}</span>
                  </Link>
                )}
                {webSettings?.company_tel2 && (
                  <Link
                    href={`tel:${webSettings?.company_tel2}`}
                    className="flex items-center gap-1.5 lg:gap-2 text-xs lg:text-sm"
                  >
                    <FaPhone
                      className="rounded-full bg-[#FFFFFF3D] p-0.5 lg:p-1 text-white w-5 h-5 lg:w-[26px] lg:h-[26px]"
                    />
                    <span className="ltr-number">{webSettings?.company_tel2}</span>
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-4">
<<<<<<< HEAD
                {/* 99acres-Style Audience Navigation Links */}
                <div className="hidden xl:flex items-center gap-3.5 text-xs font-medium text-white/90">
                  <Link href="/properties?action=sell" className="hover:text-white transition-colors">
                    {t("forBuyers")}
                  </Link>
                  <span className="text-white/40">|</span>
                  <Link href="/properties?action=rent" className="hover:text-white transition-colors">
                    {t("forTenants")}
                  </Link>
                  <span className="text-white/40">|</span>
                  <Link href="/post-property" className="hover:text-white transition-colors">
                    {t("forOwners")}
                  </Link>
                  <span className="text-white/40">|</span>
                  <Link href="/subscription-plan" className="hover:text-white transition-colors">
                    {t("forDealersBuilders")}
                  </Link>
                  <span className="text-white/40">|</span>
                  <Link href="/articles" className="hover:text-white transition-colors">
                    {t("insights")}
                  </Link>
                </div>

                <div
                  className="relative country-dropdown hidden lg:block"
                  onClick={handleShowCountryDropdown}
                >
                  <button className="flex items-center gap-1 text-sm font-medium rounded-full bg-[#FFFFFF3D] px-2 py-1 text-white focus:outline-none">
                    {countries && activeCountry ? (activeCountry.id === null ? t("all") : activeCountry.name) : t("all")}
                    {countries?.length > 0 && <FaChevronDown size={10} />}
                  </button>

                  {showCountryDropdown && (
                    <div
                      className="absolute right-0 top-3 z-[9999] mt-2 w-[140px] rounded-md border border-gray-100 bg-white shadow-lg"
                    >
                      <div
                        key="all"
                        className="hover:primaryColor hover:primaryBorderColor group block cursor-pointer border-b-2 border-dashed px-3 py-2 text-black transition-all duration-150 last:border-b-0"
                        onClick={() => {
                          handleCountryChange({ id: null, name: t("all") });
                          setShowCountryDropdown(false);
                          setOpenMenu(null);
                        }}
                      >
                        <span className="transition-all duration-150 group-hover:ml-2">
                          {t("all")}
                        </span>
                      </div>
                      {countries?.map((country) => (
                        <div
                          key={country.id}
                          className="hover:primaryColor hover:primaryBorderColor group block cursor-pointer border-b-2 border-dashed px-3 py-2 text-black transition-all duration-150 last:border-b-0"
                          onClick={() => {
                            handleCountryChange(country);
=======
                {!isArticleDetailsPage && !isListingDetailsPage && (
                  <div
                    className="relative country-dropdown hidden lg:block"
                    onClick={handleShowCountryDropdown}
                  >
                    <button className="flex items-center gap-1 text-sm font-medium rounded-full bg-[#FFFFFF3D] px-2 py-1 text-white focus:outline-none">
                      {countries && activeCountry ? (activeCountry.id === null ? t("all") : activeCountry.name) : t("all")}
                      {countries?.length > 0 && <FaChevronDown size={10} />}
                    </button>

                    {showCountryDropdown && (
                      <div
                        className="absolute right-0 top-3 z-[9999] mt-2 w-[140px] rounded-md border border-gray-100 bg-white shadow-lg"
                      >
                        <div
                          key="all"
                          className="hover:primaryColor hover:primaryBorderColor group block cursor-pointer border-b-2 border-dashed px-3 py-2 text-black transition-all duration-150 last:border-b-0"
                          onClick={() => {
                            handleCountryChange({ id: null, name: t("all") });
>>>>>>> stage/pre-merge-working-tree
                            setShowCountryDropdown(false);
                            setOpenMenu(null);
                          }}
                        >
                          <span className="transition-all duration-150 group-hover:ml-2">
<<<<<<< HEAD
                            {country.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
=======
                            {t("all")}
                          </span>
                        </div>
                        {countries?.map((country) => (
                          <div
                            key={country.id}
                            className="hover:primaryColor hover:primaryBorderColor group block cursor-pointer border-b-2 border-dashed px-3 py-2 text-black transition-all duration-150 last:border-b-0"
                            onClick={() => {
                              handleCountryChange(country);
                              setShowCountryDropdown(false);
                              setOpenMenu(null);
                            }}
                          >
                            <span className="transition-all duration-150 group-hover:ml-2">
                              {country.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
>>>>>>> stage/pre-merge-working-tree
                <div
                  className="relative language-dropdown hidden lg:block"
                  onClick={handleShowLanguageDropdown}
                >
                  <button className="flex items-center gap-1 text-sm font-medium rounded-full bg-[#FFFFFF3D] px-2 py-1 text-white focus:outline-none">
                    {languages.find((lang) => lang.code === currentLang)
                      ?.name || t("language")}
                    {languages?.length > 1 && <FaChevronDown size={10} />}
                  </button>

                  {showLangDropdown && (
                    <div
                      className="absolute right-0 top-3 z-[9999] mt-2 w-[110px] rounded-md border border-gray-100 bg-white shadow-lg"
                    >
                      {languages.map((lang) => (
                        <div
                          key={lang.code}
                          className="hover:primaryColor hover:primaryBorderColor group block cursor-pointer border-b-2 border-dashed px-3 py-2 text-black transition-all duration-150 last:border-b-0"
                          onClick={() => {
                            handleLanguageChange(lang.code);
                            setShowLangDropdown(false);
                            setOpenMenu(null); // Close any open navigation menus
                          }}
                        >
                          <span className="transition-all duration-150 group-hover:ml-2">
                            {lang.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {(webSettings?.facebook_id || webSettings?.twitter_id || webSettings?.instagram_id || webSettings?.youtube_id) && (
                  <>
                    <div className="h-4 border-r border-white/30 hidden lg:block"></div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs lg:text-sm font-medium">{t("followUs")}</span>
                      <div className="ml-2 flex items-center gap-1">
                        {webSettings?.facebook_id && (
                          <Link
                            href={webSettings.facebook_id}
                            target="_blank"
                            className="flex items-center justify-center w-6 h-6 lg:w-8 lg:h-8 rounded-full hover:bg-white/20 text-white hover:text-gray-200 transition-colors"
                            aria-label="FacebookSocialIcon"
                          >
                            <FaFacebookF className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                          </Link>
                        )}
                        {webSettings?.twitter_id && (
                          <Link
                            href={webSettings.twitter_id}
                            target="_blank"
                            className="flex items-center justify-center w-6 h-6 lg:w-8 lg:h-8 rounded-full hover:bg-white/20 text-white hover:text-gray-200 transition-colors"
                            aria-label="TwitterSocialIcon"
                          >
                            <FaXTwitter className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                          </Link>
                        )}
                        {webSettings?.instagram_id && (
                          <Link
                            href={webSettings.instagram_id}
                            target="_blank"
                            className="flex items-center justify-center w-6 h-6 lg:w-8 lg:h-8 rounded-full hover:bg-white/20 text-white hover:text-gray-200 transition-colors"
                            aria-label="InstagramSocialIcon"
                          >
                            <AiFillInstagram className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                          </Link>
                        )}
                        {webSettings?.youtube_id && (
                          <Link
                            href={webSettings.youtube_id}
                            target="_blank"
                            className="flex items-center justify-center w-6 h-6 lg:w-8 lg:h-8 rounded-full hover:bg-white/20 text-white hover:text-gray-200 transition-colors"
                            aria-label="YouTubeSocialIcon"
                          >
                            <FaYoutube className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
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

        <header className="relative z-50 w-full h-20 bg-white">
          <div className="container px-2  h-14">
            <div className="my-3 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <Link href={logoHref} title="Home" onClick={() => dispatch(setLockedFilter(null))}>
                  <ImageWithPlaceholder
                    src={webSettings?.web_logo ? webSettings?.web_logo : Logo}
                    alt="logo"
                    width={176}
                    height={56}
                    className="md:w-44 md:h-14 w-32 h-10 aspect-[176/56] object-cover"
                    priority={true}
                  />
                </Link>
                <div className="h-14 md:border-r border-gray-200 md:block"></div>
                <div className="relative">
                  <div
                    className="relative hidden cursor-pointer transition-all md:block"
                    role="button"
                    tabIndex={0}
                    onClick={() => setIsLocationDialogOpen(true)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setIsLocationDialogOpen(true);
                      }
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <div className="rounded bg-[#0000001A] p-2">
                        <BiMapPin size={28} />
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-gray-700">
                          <span className="text-sm">{t("location")}</span>
                          <FaChevronDown size={10} className="mb-0.5" />
                        </div>
                        <div className="mt-0.5 text-sm text-gray-600">
                          {location && location?.filter(Boolean)?.length > 0
                            ? location?.filter(Boolean)?.join(", ")
                            : t("selectLocation")}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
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
                          <div className="absolute right-0 top-full z-20 mt-2">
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
<<<<<<< HEAD
                  menus={dropdownMenus}
                  navItems={resolvedNavItems}
                  activeCountry={activeCountry}
                  countries={countries}
                  handleCountryChange={handleCountryChange}
=======
                  countries={countries}
                  activeCountry={activeCountry}
                  hideCountrySwitch={isArticleDetailsPage || isListingDetailsPage}
                  menus={menus}
>>>>>>> stage/pre-merge-working-tree
                  handleLanguageChange={handleLanguageChange}
                  handleCountryChange={handleCountryChange}
                  handleShowLogin={handleShowLogin}
                  handleLogout={handleLogout}
                  handleShowAreaConverter={handleShowAreaConverter}
                />

                <ul className="hidden items-center gap-4 xl:flex">
<<<<<<< HEAD
                  {resolvedNavItems.map((item) => {
                    if (item.type === 'dropdown') {
                      const isSubActive = item?.links?.some(link => router.pathname.includes(link.route) && link.route !== '/');
                      const menuKey = item.name || item.id;
                      const translatedMenu = t(menuKey);
                      const menuLabel = (translatedMenu && translatedMenu !== menuKey) ? translatedMenu : (item.title || menuKey);

                      return (
                        <li key={menuKey} className="relative dropdown-menu flex flex-col items-center">
                          <button
                            className="dropdown-trigger hover:primaryColor flex items-center gap-1 bg-transparent p-0 text-base font-medium text-gray-700 transition-all"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleMenuToggle(menuKey);
                            }}
                          >
                            <span className={isSubActive ? 'primaryColor font-bold' : ''}>
                              {menuLabel}
                            </span>
                            <FaChevronDown
                              size={10}
                              className={`transition-transform duration-200 ${openMenu === menuKey ? 'rotate-180' : ''} ${isSubActive ? 'primaryColor' : ''}`}
                            />
                          </button>

                          {isSubActive && (
                            <div className="flex gap-1 mt-1">
                              <div className="w-1 h-1 rounded-full primaryBg"></div>
                              <div className="w-1 h-1 rounded-full primaryBg"></div>
                              <div className="w-1 h-1 rounded-full primaryBg"></div>
                            </div>
                          )}

                          {openMenu === menuKey && (
                            <div className="dropdown-content absolute left-0 top-full z-20 mt-2 w-[250px] rounded-md cardBg shadow-lg newBorder">
                              <ul className="py-1 [&>li:last-child>button]:border-b-0">
                                {item?.links?.map((link) => (
                                  <li key={link.name || link.title}>
                                    <button
                                      className="hover:primaryColor hover:primaryBorderColor group block w-full cursor-pointer border-b-2 border-dashed px-3 py-2 text-left transition-all duration-150"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (link.name === "areaConverter") {
                                          setShowAreaConverter(true);
                                        } else {
                                          handleNavigateLinks(e, link);
                                        }
                                        setOpenMenu(null);
                                      }}
                                    >
                                      <span className="transition-all duration-150 group-hover:ml-2">
                                        {truncate((t(link.name) && t(link.name) !== link.name) ? t(link.name) : (link.title || link.name), 26)}
                                      </span>
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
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
                      <li key={item.id} className="hover:primaryColor font-medium text-gray-700">
                        <Link
                          href={item.route}
                          className="flex flex-col items-center"
                          onClick={() => dispatch(setLockedFilter(null))}
                          target={item.open_new_tab ? "_blank" : undefined}
                        >
                          <span className={`flex items-center gap-1 text-sm ${isLinkActive ? 'primaryColor font-bold' : ''}`}>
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
                            {linkLabel}
                          </span>
                          {isLinkActive && (
                            <div className="flex gap-1 mt-1">
                              <div className="w-1 h-1 rounded-full primaryBg"></div>
                              <div className="w-1 h-1 rounded-full primaryBg"></div>
                              <div className="w-1 h-1 rounded-full primaryBg"></div>
                            </div>
                          )}
                        </Link>
                      </li>
                    );
                  })}
=======
                  <li className="hover:primaryColor font-medium text-gray-700">
                    <Link href={`/`} className="flex flex-col items-center" onClick={() => dispatch(setLockedFilter(null))}>
                      <span className={router.pathname === '/' ? 'primaryColor font-bold' : ''}>
                        {t("home")}
                      </span>
                    </Link>
                  </li>
                  {menus.map((menu) => (
                    <li key={menu.name} className="relative dropdown-menu flex flex-col items-center">
                      <button
                        className="dropdown-trigger hover:primaryColor flex items-center gap-1 bg-transparent p-0 text-base font-medium text-gray-700 transition-all"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleMenuToggle(menu.name);
                        }}
                      >
                        <span className={menu?.links?.some(link => {
                          return router.pathname.includes(link.route) && link.route !== '/';
                        }) ? 'primaryColor font-bold' : ''}>
                          {t(menu.name)}
                        </span>
                        <FaChevronDown
                          size={10}
                          className={`transition-transform duration-200 ${openMenu === menu.name ? 'rotate-180' : ''} ${menu?.links?.some(link => {
                            return router.pathname.includes(link.route) && link.route !== '/';
                          }) ? 'primaryColor' : ''
                            }`}
                        />
                      </button>

                      {openMenu === menu.name && (
                        <div className="dropdown-content absolute left-0 top-full z-20 mt-2 w-[250px] rounded-md cardBg shadow-lg newBorder">
                          <ul className="py-1 [&>li:last-child>button]:border-b-0">
                            {menu?.links?.map((link) => (
                              <li key={link.name}>
                                <button
                                  className="hover:primaryColor hover:primaryBorderColor group block w-full cursor-pointer border-b-2 border-dashed px-3 py-2 text-left transition-all duration-150"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (link.name === "areaConverter") {
                                      setShowAreaConverter(true);
                                    } else {
                                      handleNavigateLinks(e, link);
                                    }
                                    setOpenMenu(null);
                                  }}
                                >
                                  <span className="transition-all duration-150 group-hover:ml-2">
                                    {truncate(t(link.name), 26)}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </li>
                  ))}
>>>>>>> stage/pre-merge-working-tree
                </ul>

                {agentStatusButton && (
                  <button
                    onClick={agentStatusButton.onClick}
                    disabled={agentStatusButton.disabled}
                    className={agentStatusButtonClass}
                  >
                    {agentStatusButton.icon}
                    <span className="text-nowrap">{agentStatusButton.label}</span>
                  </button>
                )}

                {/* 99acres Post Property FREE Button */}
                <Link
                  href="/post-property"
                  className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-emerald-600 bg-white hover:bg-emerald-50 text-gray-800 text-xs font-semibold shadow-sm transition-all transform hover:scale-[1.02]"
                >
                  <span>{t("postProperty")}</span>
                  <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                    {t("free")}
                  </span>
                </Link>

                {/* Workspace Role Switcher (Multi-Role RBAC) */}
                <div className="hidden md:flex items-center">
                  <WorkspaceRoleSwitcher />
                </div>

                <div className="hidden items-center gap-3 font-medium xl:flex">
                  {userData === null ? (
                    <button
                      className="hover:primaryBg flex items-center gap-2 rounded bg-gray-900 px-4 py-2 text-white transition-all"
                      onClick={handleShowLogin}
                    >
                      <FaRegUserCircle size={16} />
                      {t("login")}/{t("register")}
                    </button>
                  ) : (userData && userData?.name) ||
                    userData?.email ||
                    userData?.mobile ? (
                    <div className="relative dropdown-menu">
                      <button
                        className="dropdown-trigger hover:primaryColor flex w-max items-center gap-1 bg-transparent p-0 text-base font-medium text-gray-700 transition-all"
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
                          <div className="rounded-full aspect-[44/44] h-11 w-11 flex items-center justify-center primaryBg text-white text-xl font-bold uppercase border newBorderColor">
                            {(userData?.name)?.charAt(0) || t("user")}
                          </div>
                        )}
                        {userData?.name
                          ? truncate(userData?.name, 15)
                          : t("welcomeUser")}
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
    </>
  );
};

export default Header;