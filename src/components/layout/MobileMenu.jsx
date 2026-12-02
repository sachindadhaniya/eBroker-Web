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
import { getMenuItemMeta } from "./headerStyleConfig";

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
          <button className="xl:hidden" aria-label="MobileMenuToggler">
            <GiHamburgerMenu
              size={30}
              className="text-black"
            />
          </button>
        </SheetTrigger>
        <SheetContent
          className="cardBg flex h-full flex-col justify-between p-0 overflow-y-auto [&>button]:hidden"
          aria-describedby={"mobile-menu"}
          side={isRtl ? "left" : "right"}
        >
          <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
          <SheetDescription className="sr-only"></SheetDescription>
          <div>
            <div className="flex items-center justify-between border-b p-3 md:p-4">
              <div
                className="h-full max-w-[160px] w-full flex items-center cursor-pointer"
                onClick={handleLogoClick}
              >
                <ImageWithPlaceholder
                  src={webSettings?.web_logo || Logo}
                  alt="logo"
                  loading="lazy"
                  className="w-full h-full"
                />
              </div>
              <MdClose
                size={30}
                className="cursor-pointer primaryBackgroundBg leadColor font-bold rounded-xl p-2 h-9 w-9 sm:h-11 sm:w-11"
                onClick={toggleMenu}
              />
            </div>
            <ul className="flex flex-col ">

              {/* Location Selection */}
              <li
                className="cursor-pointer border-b-2 border-dashed border-gray-300 p-4 font-medium hover:primaryBgLight hover:primaryColor"
                onClick={handleLocationClick}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded bg-[#0000001A] p-2">
                    <BiMapPin size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1 text-gray-700">
                      <span className="text-sm font-medium">{t("location")}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-gray-600">
                      {location && location?.length > 0
                        ? location?.join(", ")
                        : t("selectLocation")}
                    </div>
                  </div>
                  <div>
                    <MdKeyboardArrowRight size={18} className="brandColor rtl:rotate-180" />
                  </div>
                </div>
              </li>

              <li
                className={`cursor-pointer border-b-2 border-dashed border-gray-300 p-4 font-medium ${activeMenu === "postProperty" ? `primaryBgLight primaryColor` : ""
                  } hover:primaryBgLight hover:primaryColor bg-emerald-50/50`}
                onClick={() => handleMenuClick("postProperty", `/post-property`)}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-emerald-800">
                    <span className="text-white text-[10px] font-extrabold bg-emerald-600 px-1.5 py-0.5 rounded tracking-wide">FREE</span>
                    {t("postProperty")}
                  </span>
                  <MdKeyboardArrowRight size={18} className="brandColor rtl:rotate-180" />
                </div>
              </li>

              {navItems && navItems.length > 0 ? (
                navItems.map((item) => {
                  if (item.type === 'dropdown') {
                    const menuKey = item.id || item.name;
                    const menuTitle = t(menuKey) || item.title;
                    return (
                      <React.Fragment key={menuKey}>
                        <li
                          className={`cursor-pointer rounded-xl px-3.5 py-2.5 font-semibold text-sm transition-colors ${activeMenu === menuKey ? "primaryBgLight primaryColor font-bold" : "text-slate-800 hover:bg-slate-100"}`}
                          onClick={() => toggleSubMenu(menuKey)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              {item.icon && <span className="text-sm leading-none">{item.icon}</span>}
                              <span>{menuTitle}</span>
                            </span>
                            <MdKeyboardArrowRight size={18}
                              className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === menuKey ? "!-rotate-90 primaryColor" : "text-slate-400"}`}
                            />
                          </div>
                        </li>
                        <ul
                          className={`overflow-hidden transition-all duration-300 border-l-2 primaryBorderColor ml-4 pl-2.5 space-y-0.5 ${openSubMenu === menuKey ? "max-h-[500px] opacity-100 py-1" : "max-h-0 opacity-0"}`}
                        >
                          {(item.links || []).map((link) => {
                            const meta = getMenuItemMeta(link.id || link.name);
                            return (
                              <li
                                key={link.name || link.title}
                                className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${activeMenu === (link.name || link.title) ? "primaryBgLight primaryColor" : "text-slate-700 hover:primaryBgLight hover:primaryColor"}`}
                                onClick={() => {
                                  if (link.name === "areaConverter") {
                                    handleShowAreaConverter();
                                  } else if (link.open_new_tab || (link.route && link.route.startsWith('http'))) {
                                    window.open(link.route, '_blank');
                                    toggleMenu();
                                  } else {
                                    handleMenuClick(link.name || link.title, link.route);
                                  }
                                }}
                              >
                                <span className="flex items-center gap-2">
                                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 ${meta.tint}`}>
                                    {link.icon || meta.icon}
                                  </span>
                                  <span>{(t(link.name) && t(link.name) !== link.name) ? t(link.name) : (link.title || link.name)}</span>
                                </span>
                                <MdKeyboardArrowRight size={16} className="text-slate-400 rtl:rotate-180" />
                              </li>
                            );
                          })}
                        </ul>
                      </React.Fragment>
                    );
                  }

                  // Direct Link
                  const itemKey = item.name || item.id || item.title;
                  const translatedDirect = t(itemKey);
                  const itemTitle = (translatedDirect && translatedDirect !== itemKey) ? translatedDirect : (item.title || itemKey);

                  return (
                    <li
                      key={itemKey}
                      className={`cursor-pointer rounded-xl px-3.5 py-2.5 font-semibold text-sm transition-colors ${activeMenu === itemKey ? "primaryBg text-white font-bold shadow-sm" : "text-slate-800 hover:bg-slate-100"}`}
                      onClick={() => handleMenuClick(itemKey, item.route)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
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
                          {itemTitle}
                        </span>
                        <MdKeyboardArrowRight size={18} className={activeMenu === itemKey ? "text-white rtl:rotate-180" : "text-slate-400 rtl:rotate-180"} />
                      </div>
                    </li>
                  );
                })
              ) : (
                menus.map((menu) => (
                  <React.Fragment key={menu.name}>
                    <li
                      className={`cursor-pointer border-b-2 border-dashed border-gray-300 p-4 font-medium ${activeMenu === menu.name ? `primaryBgLight primaryColor` : ""} hover:primaryBgLight hover:primaryColor`}
                      onClick={() => toggleSubMenu(menu.name)}
                    >
                      <div className="flex items-center justify-between">
                        {t(menu.name)}
                        <MdKeyboardArrowRight size={18}
                          className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === menu.name ? "!-rotate-90 primaryColor" : ""}`}
                        />
                      </div>
                    </li>
                    <ul
                      className={`overflow-hidden transition-all duration-300 ${openSubMenu === menu.name ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}
                    >
                      {menu.links.map((link) => (
                        <li
                          key={link.name}
                          className={`flex cursor-pointer items-center justify-between p-4 py-2 font-medium ${activeMenu === link.name ? `primaryBgLight primaryColor` : ""} hover:primaryBgLight hover:primaryColor last:border-b-2 last:border-dashed last:border-gray-300`}
                          onClick={() => {
                            if (link.name === "areaConverter") {
                              handleShowAreaConverter();
                            } else {
                              handleMenuClick(link.name, link.route);
                            }
                          }}
                        >
                          {t(link.name)}
                          <MdKeyboardArrowRight size={18} className="brandColor rtl:rotate-180" />
                        </li>
                      ))}
                    </ul>
                  </React.Fragment>
                ))
              )}
              <li className="font-medium">
                <div
                  className="flex cursor-pointer items-center justify-between border-b-2 border-dashed border-gray-300 p-4 font-medium"
                  onClick={() => toggleSubMenu("country")}
                >
                  {t("country")}:{" "}
                  {activeCountry ? (activeCountry.id === null ? t("all") : activeCountry.name) : t("all")}
                  <MdKeyboardArrowRight size={18}
                    className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === "country" ? "!-rotate-90" : ""
                      }`}
                  />
                </div>
                <ul
                  className={`overflow-hidden transition-all duration-300 ${openSubMenu === "country"
                    ? "max-h-96 opacity-100"
                    : "max-h-0 opacity-0"
                    }`}
                >
                  <li
                    className={`flex cursor-pointer items-center justify-between p-4 py-2 ${activeCountry?.id === null
                      ? "primaryColor font-semibold"
                      : ""
                      } hover:primaryBgLight hover:primaryColor`}
                    onClick={() => {
                      if (handleCountryChange) handleCountryChange({ id: null, name: t("all") });
                      toggleSubMenu("country");
                    }}
                  >
                    {t("all")}
                    <MdKeyboardArrowRight size={18} className="brandColor rtl:rotate-180" />
                  </li>
                  {countries &&
                    countries.map((country) => (
                      <li
                        key={country.id}
                        className={`flex cursor-pointer items-center justify-between p-4 py-2 ${activeCountry?.id === country.id
                          ? "primaryColor font-semibold"
                          : ""
                          } hover:primaryBgLight hover:primaryColor last:border-b-2 last:border-dashed last:border-gray-300`}
                        onClick={() => {
                          if (handleCountryChange) handleCountryChange(country);
                          toggleSubMenu("country");
                        }}
                      >
                        {country.name}
                        <MdKeyboardArrowRight size={18} className="brandColor rtl:rotate-180" />
                      </li>
                    ))}
                </ul>
              </li>
              <li
                className={`font-medium`}
              >
                <div
                  className="flex cursor-pointer items-center justify-between border-b-2 border-dashed border-gray-300 p-4 font-medium"
                  onClick={() => toggleSubMenu("language")}
                >
                  {t("language")}:{" "}
                  {languages &&
                    languages.find((lang) => lang.code === currentLang)?.name}
                  <MdKeyboardArrowRight size={18}
                    className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === "language" ? "!-rotate-90" : ""
                      }`}
                  />
                </div>
                <ul
                  className={`overflow-hidden transition-all duration-300 ${openSubMenu === "language"
                    ? "max-h-96 opacity-100"
                    : "max-h-0 opacity-0"
                    }`}
                >
                  {languages &&
                    languages.map((lang) => (
                      <li
                        key={lang.code}
                        className={`flex cursor-pointer items-center justify-between p-4 py-2 ${currentLang === lang.code
                          ? "primaryColor font-semibold"
                          : ""
                          } hover:primaryBgLight hover:primaryColor last:border-b-2 last:border-dashed last:border-gray-300`}
                        onClick={() => {
                          handleLanguageChange(lang.code);
                          toggleSubMenu("language");
                        }}
                      >
                        {lang.name}
                        <MdKeyboardArrowRight size={18} className="brandColor rtl:rotate-180" />
                      </li>
                    ))}
                </ul>
              </li>
              {!hideCountrySwitch && (
                <li
                  className={`font-medium`}
                >
                  <div
                    className="flex cursor-pointer items-center justify-between border-b-2 border-dashed border-gray-300 p-4 font-medium"
                    onClick={() => toggleSubMenu("country")}
                  >
                    {t("country")}:{" "}
                    {activeCountry ? (activeCountry.id === null ? t("all") : activeCountry.name) : ""}
                    <MdKeyboardArrowRight size={18}
                      className={`transition-transform duration-300 ltr:rotate-0 rtl:-rotate-180 ${openSubMenu === "country" ? "!-rotate-90" : ""
                        }`}
                    />
                  </div>
                  <ul
                    className={`overflow-hidden transition-all duration-300 ${openSubMenu === "country"
                      ? "max-h-96 opacity-100"
                      : "max-h-0 opacity-0"
                      }`}
                  >
                    <li
                      key="all"
                      className={`flex cursor-pointer items-center justify-between p-4 py-2 ${activeCountry?.id === null
                        ? "primaryColor font-semibold"
                        : ""
                        } hover:primaryBgLight hover:primaryColor last:border-b-2 last:border-dashed last:border-gray-300`}
                      onClick={() => {
                        handleCountryChange({ id: null, name: t("all") });
                        toggleSubMenu("country");
                      }}
                    >
                      {t("all")}
                      <MdKeyboardArrowRight size={18} className="brandColor rtl:rotate-180" />
                    </li>
                    {countries &&
                      countries.map((country) => (
                        <li
                          key={country.id}
                          className={`flex cursor-pointer items-center justify-between p-4 py-2 ${activeCountry?.id === country.id
                            ? "primaryColor font-semibold"
                            : ""
                            } hover:primaryBgLight hover:primaryColor last:border-b-2 last:border-dashed last:border-gray-300`}
                          onClick={() => {
                            handleCountryChange(country);
                            toggleSubMenu("country");
                          }}
                        >
                          {country.name}
                          <MdKeyboardArrowRight size={18} className="brandColor rtl:rotate-180" />
                        </li>
                      ))}
                  </ul>
                </li>
              )}
              {/* Partner with Us Mobile Section (1 Account = 1 Exclusive Access) */}
              {(canAccessRoleProgram(userData, "agent") ||
                canAccessRoleProgram(userData, "builder") ||
                canAccessRoleProgram(userData, "agency")) && (
              <li className="mt-3 pt-3 border-t border-gray-100 px-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  <MdOutlineHandshake className="size-4 text-primary" />
                  <span>{t("partnerWithUs") || "Partner with Us"}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {canAccessRoleProgram(userData, "agent") && (
                  <button
                    onClick={() => {
                      handleNavigation("/become-agent");
                      toggleMenu();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 text-left transition-colors"
                  >
                    <MdOutlineVerifiedUser className="size-4 text-emerald-600" />
                    <span>{t("becomeAgent") || "Become an Agent"}</span>
                  </button>
                  )}
                  {canAccessRoleProgram(userData, "builder") && (
                  <button
                    onClick={() => {
                      handleNavigation("/become-builder");
                      toggleMenu();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700 text-left transition-colors"
                  >
                    <BiBuildingHouse className="size-4 text-blue-600" />
                    <span>{t("becomeBuilder") || "Become a Builder"}</span>
                  </button>
                  )}
                  {canAccessRoleProgram(userData, "agency") && (
                  <button
                    onClick={() => {
                      handleNavigation("/become-agency");
                      toggleMenu();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 text-left transition-colors"
                  >
                    <HiOutlineOfficeBuilding className="size-4 text-purple-600" />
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
