import React, { useState, useEffect } from "react";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import Logo from "@/assets/logo.png";
import {
  MdClose,
  MdKeyboardArrowRight,
  MdOutlineVerifiedUser,
  MdOutlineHandshake,
} from "react-icons/md";
import { GiHamburgerMenu } from "react-icons/gi";
import { BiMapPin, BiBuildingHouse } from "react-icons/bi";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { useSelector, useDispatch } from "react-redux";
import { setLockedFilter } from "@/redux/slices/propertyListSlice";
import { useRouter } from "next/router";
import { showLoginSwal } from "@/utils/helperFunction";
import { useTranslation } from "../context/TranslationContext";
import LocationSearchWithRadius from "../location-search/LocationSearchWithRadius";
import { setLocationAction } from "@/redux/slices/locationSlice";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { webSettingsQueryDef } from "@/lib/siteQueries";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { canAccessRoleProgram } from "@/utils/roleExclusivity";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { MenuBadge, MenuIcon } from "./MenuBadgeAndIcon";
import { getHighlightStyleClasses, isMenuItemVisible } from "@/utils/headerMenuUtils";

import CustomLink from "../context/CustomLink";

function MenuAction({ href, newTab, className, children, onClick, ...props }) {
  const classes = `w-full text-start focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${className}`;
  return (
    <li>
      {href ? (
        <CustomLink
          href={href}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
          className={classes}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onClick();
          }}
        >
          {children}
        </CustomLink>
      ) : (
        <button type="button" className={classes} onClick={onClick} {...props}>
          {children}
        </button>
      )}
    </li>
  );
}

const MobileMenu = ({
  isMenuOpen,
  toggleMenu,
  menus = [],
  navItems = [],
  languages,
  countries = [],
  activeCountry,
  hideCountrySwitch = false,
  isScrolled,
  handleCountryChange,
  handleLanguageChange,
  handleShowLogin,
  handleLogout,
  handleShowAreaConverter,
}) => {
  const t = useTranslation();
  const isRtl = useSSRSafeIsRTL();
  const router = useRouter();
  const dispatch = useDispatch();
  const isUserLoggedIn = useAuthStatus();
  const [openSubMenu, setOpenSubMenu] = useState("");
  const [activeMenu, setActiveMenu] = useState(""); // Track the active menu
  const [isLocationDialogOpen, setIsLocationDialogOpen] = useState(false);

  // useActiveLocale() stays "en"/resolvedLocale until mount, then the real Redux value — a raw active_language read can already be truthy (returning visitor's persisted language) on the client's first render while the server has none, causing a hydration mismatch on the language dropdown's selected-language highlighting/label.
  const currentLang = useActiveLocale();

  const userData = useSelector((state) => state.User?.data);

  const isAgent = userData?.is_agent;
  const isAgentVerificationNotApplied = userData?.become_agent_status === "not_applied";
  const isBecomeAgentRoute = router.asPath?.split("?")?.[0]?.startsWith("/become-agent");
  const isApprovedAgent = userData?.become_agent_status === "approved" && userData?.is_agent === true;
  const isAgentOwnListingDetailsPage =
    router?.pathname?.startsWith("/agent/my-property") ||
    router?.pathname?.startsWith("/agent/my-project");
  const logoHref = isApprovedAgent && isAgentOwnListingDetailsPage ? "/agent/dashboard" : "/";

  const handleLogoClick = () => {
    handleNavigation(logoHref);
    toggleMenu();
  };

  const userSelectedLocation = useSelector((state) => state.location);
  // Prefer the react-query cache (SSR-prefetched, consistent server/first client render) over Redux, which only populates post-mount — see the matching fix in Header.jsx.
  const webSettingsQuery = useQuery(webSettingsQueryDef());
  const webSettingsFromRedux = useSelector((state) => state.WebSetting?.data);
  const webSettings = webSettingsQuery.data || webSettingsFromRedux;

  // Location state management
  const isUserLocationSet =
    userSelectedLocation?.city !== "" &&
    userSelectedLocation?.state !== "" &&
    userSelectedLocation?.country !== "";

  const [location, setLocation] = useState(
    isUserLocationSet
      ? [
        userSelectedLocation?.city,
        userSelectedLocation?.state,
        userSelectedLocation?.country,
      ]
      : [],
  );

  // Update location when Redux state changes
  useEffect(() => {
    if (isUserLocationSet) {
      setLocation([
        userSelectedLocation?.city,
        userSelectedLocation?.state,
        userSelectedLocation?.country,
      ]);
    }
  }, [userSelectedLocation]);

  const toggleSubMenu = (menuName) => {
    setOpenSubMenu((prev) => (prev === menuName ? "" : menuName));
  };

  const handleMenuClick = (menuName, path = "") => {
    setActiveMenu(menuName);
    handleNavigation(`${path}`);
    toggleMenu(); // Optionally close the menu on selection
  };

  const handleNavigation = (path) => {
    dispatch(setLockedFilter(null));
    router.push({
      pathname: path,
      query: { lang: router.query.lang || currentLang },
    });
  };

  const handleBecomeAgentClick = () => {
    if (userData) {
      handleNavigation(`/become-agent`);
    } else {
      showLoginSwal("oops", "plzLoginFirstToBecomeAgent", () => {
        handleShowLogin();
      }, t);
    }
    toggleMenu();
  };

  // Handle location selection
  const handleLocationClick = () => {
    setIsLocationDialogOpen(true);
    toggleMenu(); // Close mobile menu when opening location dialog
  };

  const handlePlaceSelected = (place) => {
    if (place && place.formatted_address) {
      const address = place.formatted_address;
      const latitude = place.geometry?.location?.lat();
      const longitude = place.geometry?.location?.lng();

      setLocation(address); // Update local state
      dispatch(
        setLocationAction({ formatted_address: address, latitude, longitude }),
      ); // Update Redux
      setIsLocationDialogOpen(false); // Close dialog
      toast.success(t("locationUpdated"));
    } else {
      console.error("Invalid place selected:", place);
      toast.error(t("invalidLocationSelected"));
    }
  };

  return (
    <>
      <Sheet open={isMenuOpen} onOpenChange={toggleMenu}>
        <SheetTrigger asChild>
          <button
            type="button"
            className="min-[1536px]:hidden p-2 rounded-xl text-white hover:bg-white/15 transition-colors"
            aria-label="MobileMenuToggler"
          >
            <GiHamburgerMenu size={24} />
          </button>
        </SheetTrigger>
        <SheetContent
          className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 flex h-full flex-col justify-between p-0 overflow-y-auto [&>button]:hidden"
          aria-describedby={"mobile-menu"}
          side={isRtl ? "right" : "left"}
        >
          <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
          <SheetDescription className="sr-only"></SheetDescription>
          <div className="pb-6">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md px-4 py-3.5">
              <button
                type="button"
                className="h-full max-w-[150px] w-full flex items-center cursor-pointer"
                onClick={handleLogoClick}
              >
                <ImageWithPlaceholder
                  src={webSettings?.web_logo || Logo}
                  alt="logo"
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </button>
              <button
                type="button"
                aria-label="Close Menu"
                onClick={toggleMenu}
                className="cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl p-2 transition-colors"
              >
                <MdClose size={22} />
              </button>
            </div>
            <ul className="flex flex-col px-3 pt-3 space-y-1.5">

              {/* Location Selection */}
              <MenuAction
                className="cursor-pointer rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 p-3.5 font-medium hover:border-primary/40 transition-colors"
                onClick={handleLocationClick}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 text-primary p-2.5 shrink-0">
                    <BiMapPin size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 text-slate-900 dark:text-slate-100">
                      <span className="text-sm font-semibold">{t("location")}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                      {location && location?.length > 0
                        ? location?.join(", ")
                        : t("selectLocation")}
                    </div>
                  </div>
                  <div>
                    <MdKeyboardArrowRight size={18} className="text-slate-400 rtl:rotate-180" />
                  </div>
                </div>
              </MenuAction>

              <MenuAction
                href="/post-property"
                className={`block cursor-pointer rounded-xl border border-emerald-500/30 p-3.5 font-medium transition-colors ${activeMenu === "postProperty" ? `primaryBgLight primaryColor` : "bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/60"
                  }`}
                onClick={() => handleMenuClick("postProperty", `/post-property`)}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-sm text-emerald-800 dark:text-emerald-300">
                    <span className="text-white text-[10px] font-extrabold bg-emerald-600 px-2 py-0.5 rounded-full tracking-wide">FREE</span>
                    {t("postProperty")}
                  </span>
                  <MdKeyboardArrowRight size={18} className="text-emerald-600 dark:text-emerald-400 rtl:rotate-180" />
                </div>
              </MenuAction>

              {navItems && navItems.length > 0 ? (
                navItems
                  .filter((item) => isMenuItemVisible(item, { isUserLoggedIn, platform: "web" }))
                  .map((item) => {
                  const topHighlightClass = getHighlightStyleClasses(item.highlight_style, {
                    variant: "mobile_item",
                  });
                  if (item.type === 'dropdown') {
                    const menuKey = item.id || item.name;
                    const menuTitle = t(menuKey) || item.title;
                    const visibleLinks = (item.links || [])
                      .filter((link) => isMenuItemVisible(link, { isUserLoggedIn, platform: "web" }))
                      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
                    return (
                      <li key={menuKey}>
                        <button type="button" aria-expanded={openSubMenu === menuKey}
                          className={`w-full text-start cursor-pointer rounded-xl px-3.5 py-2.5 font-semibold text-sm transition-colors ${
                            topHighlightClass ||
                            (activeMenu === menuKey ? "primaryBgLight primaryColor font-bold" : "text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70")
                          }`}
                          onClick={() => toggleSubMenu(menuKey)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <MenuIcon icon={item.icon} className="text-sm" />
                              <MenuBadge badge={item.badge} badgeColor={item.badge_color} />
                              <span>{menuTitle}</span>
                            </span>
                            <MdKeyboardArrowRight size={18}
                              className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === menuKey ? "!rotate-90 primaryColor" : "text-slate-400"}`}
                            />
                          </div>
                        </button>
                        <ul
                          hidden={openSubMenu !== menuKey}
                          className="border-s-2 primaryBorderColor ms-4 ps-2.5 space-y-0.5 py-1"
                        >
                          {visibleLinks.map((link) => {
                            const subtitleText = link.description ? String(link.description).trim() : "";
                            const hasIcon = Boolean(link.icon && String(link.icon).trim());
                            const linkHighlightClass = getHighlightStyleClasses(link.highlight_style, {
                              variant: "mobile_item",
                            });
                            return (
                              <MenuAction
                                key={link.id || link.name || link.title}
                                href={link.name === "areaConverter" ? undefined : link.route}
                                newTab={link.open_new_tab || link.route?.startsWith('http')}
                                className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                                  linkHighlightClass ||
                                  (activeMenu === (link.name || link.title) ? "primaryBgLight primaryColor" : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:primaryColor")
                                }`}
                                onClick={() => {
                                  if (link.name === "areaConverter") {
                                    handleShowAreaConverter();
                                  } else if (link.open_new_tab || (link.route && link.route.startsWith('http'))) {
                                    window.open(link.route, '_blank', 'noopener,noreferrer');
                                    toggleMenu();
                                  } else {
                                    handleMenuClick(link.name || link.title, link.route);
                                  }
                                }}
                              >
                                <span className="flex items-center gap-2 min-w-0 flex-1">
                                  {hasIcon && (
                                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                      <MenuIcon icon={link.icon} />
                                    </span>
                                  )}
                                  <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-1.5">
                                      <span className="truncate">{(t(link.name) && t(link.name) !== link.name) ? t(link.name) : (link.title || link.name)}</span>
                                      <MenuBadge badge={link.badge} badgeColor={link.badge_color} />
                                    </span>
                                    {subtitleText && (
                                      <span className="block text-[10px] font-normal text-slate-500 dark:text-slate-400 truncate">
                                        {subtitleText}
                                      </span>
                                    )}
                                  </span>
                                </span>
                                <MdKeyboardArrowRight size={16} className="text-slate-400 shrink-0 rtl:rotate-180" />
                              </MenuAction>
                            );
                          })}
                        </ul>
                      </li>
                    );
                  }

                  // Direct Link
                  const itemKey = item.name || item.id || item.title;
                  const translatedDirect = t(itemKey);
                  const itemTitle = (translatedDirect && translatedDirect !== itemKey) ? translatedDirect : (item.title || itemKey);

                  return (
                    <MenuAction
                      key={item.id || itemKey}
                      href={item.route}
                      newTab={item.open_new_tab || item.route?.startsWith('http')}
                      className={`block cursor-pointer rounded-xl px-3.5 py-2.5 font-semibold text-sm transition-colors ${
                        topHighlightClass ||
                        (activeMenu === itemKey ? "primaryBg text-white font-bold shadow-sm" : "text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70")
                      }`}
                      onClick={() => {
                        if (item.open_new_tab || (item.route && item.route.startsWith('http'))) {
                          window.open(item.route, '_blank', 'noopener,noreferrer');
                          toggleMenu();
                        } else {
                          handleMenuClick(itemKey, item.route);
                        }
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 min-w-0">
                          <MenuIcon icon={item.icon} className="text-sm" />
                          <MenuBadge badge={item.badge} badgeColor={item.badge_color} />
                          <span className="min-w-0">
                            <span className="block truncate">{itemTitle}</span>
                            {item.description && (
                              <span className="block text-[10px] font-normal opacity-80 truncate">
                                {item.description}
                              </span>
                            )}
                          </span>
                        </span>
                        <MdKeyboardArrowRight size={18} className={`shrink-0 ${activeMenu === itemKey ? "text-white rtl:rotate-180" : "text-slate-400 rtl:rotate-180"}`} />
                      </div>
                    </MenuAction>
                  );
                })
              ) : (
                menus.map((menu) => (
                  <li key={menu.name}>
                    <button type="button" aria-expanded={openSubMenu === menu.name}
                      className={`w-full text-start cursor-pointer rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${activeMenu === menu.name ? `primaryBgLight primaryColor` : "text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"}`}
                      onClick={() => toggleSubMenu(menu.name)}
                    >
                      <div className="flex items-center justify-between">
                        {t(menu.name)}
                        <MdKeyboardArrowRight size={18}
                          className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === menu.name ? "!rotate-90 primaryColor" : "text-slate-400"}`}
                        />
                      </div>
                    </button>
                    <ul
                      hidden={openSubMenu !== menu.name}
                      className="border-s-2 primaryBorderColor ms-4 ps-2.5 space-y-0.5 py-1"
                    >
                      {menu.links.map((link) => (
                        <MenuAction
                          key={link.name}
                          href={link.name === "areaConverter" ? undefined : link.route}
                          className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${activeMenu === link.name ? `primaryBgLight primaryColor` : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"}`}
                          onClick={() => {
                            if (link.name === "areaConverter") {
                              handleShowAreaConverter();
                            } else {
                              handleMenuClick(link.name, link.route);
                            }
                          }}
                        >
                          {t(link.name)}
                          <MdKeyboardArrowRight size={16} className="text-slate-400 rtl:rotate-180" />
                        </MenuAction>
                      ))}
                    </ul>
                  </li>
                ))
              )}

              {/* Language Switcher */}
              <li className="pt-2 mt-2 border-t border-slate-200/80 dark:border-slate-800 font-medium">
                <button type="button" aria-expanded={openSubMenu === "language"}
                  className="flex w-full text-start cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                  onClick={() => toggleSubMenu("language")}
                >
                  <span>
                    {t("language")}:{" "}
                    <span className="primaryColor">
                      {languages && languages.find((lang) => lang.code === currentLang)?.name}
                    </span>
                  </span>
                  <MdKeyboardArrowRight size={18}
                    className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === "language" ? "!rotate-90 primaryColor" : "text-slate-400"}`}
                  />
                </button>
                <ul
                  hidden={openSubMenu !== "language"}
                  className="border-s-2 primaryBorderColor ms-4 ps-2.5 space-y-0.5 py-1"
                >
                  {languages &&
                    languages.map((lang) => (
                      <MenuAction
                        key={lang.code}
                        className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${currentLang === lang.code
                          ? "primaryBgLight primaryColor"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                          }`}
                        onClick={() => {
                          handleLanguageChange(lang.code);
                          toggleSubMenu("language");
                        }}
                      >
                        {lang.name}
                        <MdKeyboardArrowRight size={16} className="text-slate-400 rtl:rotate-180" />
                      </MenuAction>
                    ))}
                </ul>
              </li>

              {/* Country Switcher */}
              {!hideCountrySwitch && (
                <li className="font-medium">
                  <button type="button" aria-expanded={openSubMenu === "country"}
                    className="flex w-full text-start cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                    onClick={() => toggleSubMenu("country")}
                  >
                    <span>
                      {t("country")}:{" "}
                      <span className="primaryColor">
                        {activeCountry ? (activeCountry.id === null ? t("all") : activeCountry.name) : t("all")}
                      </span>
                    </span>
                    <MdKeyboardArrowRight size={18}
                      className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === "country" ? "!rotate-90 primaryColor" : "text-slate-400"}`}
                    />
                  </button>
                  <ul
                    hidden={openSubMenu !== "country"}
                    className="border-s-2 primaryBorderColor ms-4 ps-2.5 space-y-0.5 py-1"
                  >
                    <MenuAction
                      key="all"
                      className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${activeCountry?.id === null
                        ? "primaryBgLight primaryColor"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                        }`}
                      onClick={() => {
                        if (handleCountryChange) handleCountryChange({ id: null, name: t("all") });
                        toggleSubMenu("country");
                      }}
                    >
                      {t("all")}
                      <MdKeyboardArrowRight size={16} className="text-slate-400 rtl:rotate-180" />
                    </MenuAction>
                    {countries &&
                      countries.map((country) => (
                        <MenuAction
                          key={country.id}
                          className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${activeCountry?.id === country.id
                            ? "primaryBgLight primaryColor"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                            }`}
                          onClick={() => {
                            if (handleCountryChange) handleCountryChange(country);
                            toggleSubMenu("country");
                          }}
                        >
                          {country.name}
                          <MdKeyboardArrowRight size={16} className="text-slate-400 rtl:rotate-180" />
                        </MenuAction>
                      ))}
                  </ul>
                </li>
              )}

              {/* Partner with Us Mobile Section (1 Account = 1 Exclusive Access) */}
              {(canAccessRoleProgram(userData, "agent") ||
                canAccessRoleProgram(userData, "builder") ||
                canAccessRoleProgram(userData, "agency")) && (
              <li className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 px-1">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-2">
                  <MdOutlineHandshake className="size-4 text-primary" />
                  <span>{t("partnerWithUs") || "Partner with Us"}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {canAccessRoleProgram(userData, "agent") && (
                  <button
                    type="button"
                    onClick={() => {
                      handleNavigation("/become-agent");
                      toggleMenu();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-300 text-start transition-colors"
                  >
                    <MdOutlineVerifiedUser className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{t("becomeAgent") || "Become an Agent"}</span>
                  </button>
                  )}
                  {canAccessRoleProgram(userData, "builder") && (
                  <button
                    type="button"
                    onClick={() => {
                      handleNavigation("/become-builder");
                      toggleMenu();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-700 dark:hover:text-blue-300 text-start transition-colors"
                  >
                    <BiBuildingHouse className="size-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>{t("becomeBuilder") || "Become a Builder"}</span>
                  </button>
                  )}
                  {canAccessRoleProgram(userData, "agency") && (
                  <button
                    type="button"
                    onClick={() => {
                      handleNavigation("/become-agency");
                      toggleMenu();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 hover:text-purple-700 dark:hover:text-purple-300 text-start transition-colors"
                  >
                    <HiOutlineOfficeBuilding className="size-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span>{t("becomeAgency") || "Become an Agency"}</span>
                  </button>
                  )}
                </div>
              </li>
              )}
            </ul>
          </div>
        </SheetContent>
      </Sheet>

      {/* Location Search Dialog */}
      <LocationSearchWithRadius
        isOpen={isLocationDialogOpen}
        onClose={() => setIsLocationDialogOpen(false)}
        onPlaceSelected={handlePlaceSelected}
      />
    </>
  );
};

export default MobileMenu;
