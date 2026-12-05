"use client";

import { useState, useEffect } from "react";
import { MdAddCircleOutline, MdTranslate } from "react-icons/md";
import { FaChevronDown, FaBell, FaUser, FaCalendarAlt } from "react-icons/fa";
import { useTranslation } from "../context/TranslationContext";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from "react-redux";
import { setIsLanguageLoaded } from "@/redux/slices/languageSlice";
import { beforeLogoutApi } from "@/api/apiRoutes";
import { handlePropertyAddCheck, handleProjectAddCheck, VerifiedAgentBadge, timeAgo } from "@/utils/helperFunction";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

import { BiBuildingHouse, BiCollapse, BiExpand, BiRightArrowAlt } from "react-icons/bi";

import { store } from "@/redux/store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Swal from "sweetalert2";
import { logout, setRole } from "@/redux/slices/authSlice";
import FirebaseData from "@/utils/Firebase";
import { IoHomeOutline } from "react-icons/io5";
import { useSidebar } from "@/components/ui/sidebar";
import { getNotificationListApi } from "@/api/apiRoutes";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import { useActiveLocale } from "@/hooks/useActiveLocale";
import { useSwitchRoleOnLeave } from "@/hooks/useSwitchRoleOnLeave";

const AgentHeader = ({ isMobile }) => {
    const t = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch();
    const switchToUserOnLeave = useSwitchRoleOnLeave("user");
    const isRtl = useSSRSafeIsRTL();
    const { lang } = router?.query;

    // Get sidebar state from shadcn sidebar context
    const { state: sidebarState, isMobile: sidebarIsMobile, toggleSidebar } = useSidebar();

    // Redux state for language management
    const languages = useSelector((state) => state.LanguageSettings?.languages);
    const currentLang = useActiveLocale();
    const langFile = useSelector((state) => state.LanguageSettings?.current_language);
    const isLanguageLoaded = useSelector((state) => state.LanguageSettings?.isLanguageLoaded);
    const availableLanguages = languages;
    const webSettings = useSelector((state) => state.WebSetting?.data);

    // State for dropdowns
    const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
    const [recentNotifications, setRecentNotifications] = useState([]);

    // Get user data from Redux store
    const reduxUser = useSelector((state) => state.User?.data);
    const userData = reduxUser || store.getState()?.User?.data;
    const isAgent = userData?.is_agent === true && userData?.become_agent_status === "approved";

    const { signOut } = FirebaseData();
    const FcmToken = useSelector((state) => state.WebSetting?.fcmToken);


    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.language-dropdown')) {
                setIsLangDropdownOpen(false);
            }
            if (!event.target.closest('.profile-dropdown')) {
                setIsProfileDropdownOpen(false);
            }
            if (!event.target.closest('.notification-dropdown')) {
                setIsNotificationDropdownOpen(false);
            }
        };

        if (isLangDropdownOpen || isProfileDropdownOpen || isNotificationDropdownOpen) {
            document.addEventListener('click', handleClickOutside);
        }

        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [isLangDropdownOpen, isProfileDropdownOpen, isNotificationDropdownOpen]);

    // Fetch last 3 notifications for the header dropdown
    useEffect(() => {
        const fetchRecentNotifications = async () => {
            try {
                const res = await getNotificationListApi({ limit: 3, offset: 0 });
                if (res && !res.error) {
                    setRecentNotifications(res.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch notifications:", error);
            }
        };

        fetchRecentNotifications();
    }, []);


    // Language change handler - based on main Header implementation
    const handleLanguageChange = async (newLang) => {
        try {
            // Skip if already the current language
            if (newLang === currentLang?.code) return;

            if (typeof window !== "undefined") {
                Cookies.set("language_code", newLang, { expires: 365, sameSite: "Lax", path: "/" });
            }

            // Close dropdown
            setIsLangDropdownOpen(false);

            // Set loading state before language change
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
        } catch (error) {
            console.error("Failed to change language:", error);
            toast.error(t("languageChangeError"));
        }
    };

    // Handle profile menu navigation
    const handleProfileMenuClick = (menuType) => {
        setIsProfileDropdownOpen(false);

        switch (menuType) {
            case 'properties':
                router.push(`/agent/properties?lang=${lang}`);
                break;
            case 'project':
                router.push(`/agent/projects?lang=${lang}`);
                break;
            case 'booking':
                router.push(`/agent/bookings?lang=${lang}`);
                break;
            case 'profile':
                router.push(`/agent/profile?lang=${lang}`);
                break;
            case 'notifications':
                router.push(`/agent/notifications?lang=${lang}`);
                break;
            default:
                break;
        }
    };

    // Handle logout functionality
    const handleLogout = async () => {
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
                            switchToUserOnLeave();
                            signOut();
                            toast.success(t("logoutSuccess"));
                            router.push("/");
                        }
                    } else {
                        dispatch(logout());
                        switchToUserOnLeave();
                        signOut();
                        toast.success(t("logoutSuccess"));
                        router.push("/");
                    }
                } catch (error) {
                    console.error("Error logging out:", error);
                }
            }
        });
    };


    const handleSwitchToUserClick = () => {
        switchToUserOnLeave();
        router.push(`/?lang=${lang}`);
    };


    return (
        <header className="mx-4 sm:mx-6 mt-3 mb-1 px-4 py-2.5 bg-card/90 backdrop-blur-md rounded-2xl border border-border shadow-card flex items-center justify-between relative z-50 transition-all duration-300 ease-out">
            {/* Left Section - Sidebar Toggle */}
            <div className="flex-shrink-0">
                {(sidebarIsMobile || sidebarState === "expanded") && (
                    <button
                        onClick={toggleSidebar}
                        className="text-lg rounded-full h-10 w-10 flex items-center justify-center font-semibold primaryBgLight12 hover:bg-muted transition-colors ms-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label="Collapse Sidebar"
                    >
                        <div className="block md:hidden">
                            <BiExpand className="primaryColor h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="hidden md:block">
                            <BiCollapse className="primaryColor h-5 w-5" aria-hidden="true" />
                        </div>
                    </button>
                )}
            </div>

            {/* Right Section - User Controls */}
            <div className="flex items-center gap-1.5 lg:gap-3 flex-shrink-0 min-w-0">
                {/* Desktop Only - Language Dropdown */}
                {!isMobile && (
                    <div className="relative language-dropdown">
                        <button
                            className="flex w-max items-center gap-2 bg-card border border-border rounded-full p-1 transition-all hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (isProfileDropdownOpen) setIsProfileDropdownOpen(false);
                                if (isNotificationDropdownOpen) setIsNotificationDropdownOpen(false);
                                setIsLangDropdownOpen(!isLangDropdownOpen);
                            }}
                        >
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
                                <MdTranslate className="text-foreground h-[18px] w-[18px]" />
                            </span>
                            <span className="hidden lg:inline text-[15px] font-medium text-foreground">
                                {languages?.find((lang) => lang.code === currentLang)?.name || t("language")}
                            </span>
                            <FaChevronDown
                                size={12}
                                className={`hidden lg:inline text-foreground me-2 transition-transform duration-200 ${isLangDropdownOpen ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {isLangDropdownOpen && (
                            <div className={`absolute ${isRtl ? "left-0" : "right-0"} rtl:left-0 rtl:right-auto ltr:right-0 ltr:left-auto top-full z-[9999] mt-1 w-[140px] rounded-2xl bg-popover text-popover-foreground shadow-card border border-border`}>
                                <ul className="py-1 [&>li:last-child>button]:border-b-0">
                                    {languages &&
                                        languages.map((lang) => (
                                            <li key={lang.code}>
                                                <button
                                                    className="hover:text-primary hover:border-primary group block w-full cursor-pointer border-b-2 border-dashed border-border px-3 py-2 text-start transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handleLanguageChange(lang.code);
                                                    }}
                                                >
                                                    <span className="transition-all duration-150 group-hover:ms-2">
                                                        {lang.name}
                                                    </span>
                                                </button>
                                            </li>
                                        ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {/* Notification Bell */}
                <div className="relative notification-dropdown">
                    <button
                        className="relative flex items-center justify-center w-11 h-11 rounded-full bg-muted border border-border hover:bg-muted/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (isProfileDropdownOpen) setIsProfileDropdownOpen(false);
                            if (isLangDropdownOpen) setIsLangDropdownOpen(false);
                            setIsNotificationDropdownOpen(!isNotificationDropdownOpen);
                        }}
                        aria-label={t("notifications")}
                    >
                        <FaBell className="text-foreground h-4 w-4" />
                    </button>

                    {isNotificationDropdownOpen && (
                        <div className={`fixed lg:absolute left-4 right-4 top-24 lg:top-full z-[9999] lg:mt-2 max-w-sm mx-auto lg:mx-0 lg:w-96 ${isRtl ? "lg:left-0 lg:right-auto" : "lg:right-0 lg:left-auto"} rtl:lg:left-0 rtl:lg:right-auto ltr:lg:right-0 ltr:lg:left-auto bg-popover text-popover-foreground rounded-2xl shadow-card border border-border overflow-hidden`}>
                            {recentNotifications.length > 0 ? (
                                <>
                                    <div className="max-h-[360px] overflow-y-auto">
                                        {recentNotifications.map((notification, index) => (
                                            <div key={notification.id || index} className="border-b border-border p-4 last:border-b-0 text-start">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary flex-shrink-0">
                                                        <FaBell className="text-primary-foreground" size={10} />
                                                    </div>
                                                    <p className="flex-1 min-w-0 font-bold text-sm text-foreground truncate text-start">
                                                        {notification.title || t("notification")}
                                                    </p>
                                                    <p className="flex-shrink-0 text-xs text-muted-foreground whitespace-nowrap">
                                                        {timeAgo(notification.date || notification.created_at)}
                                                    </p>
                                                </div>
                                                <p className="mt-1.5 ps-8 text-sm text-muted-foreground line-clamp-2 text-start">
                                                    {notification.message || notification.description || ""}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                    <button
                                        className="flex items-center justify-center gap-1 w-full py-2.5 px-3 bg-primary hover:opacity-90 transition-opacity text-primary-foreground text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={() => {
                                            setIsNotificationDropdownOpen(false);
                                            router.push(`/agent/notifications?lang=${lang}`);
                                        }}
                                    >
                                        {t("viewAllNotification")}
                                        <BiRightArrowAlt size={18} className="rtl:rotate-180" />
                                    </button>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-8 text-center px-4">
                                    <FaBell className="text-muted-foreground/40 h-8 w-8 mb-2" />
                                    <p className="text-muted-foreground text-sm">{t("noNotificationsFound")}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Desktop Only - User Profile Dropdown */}

                <div className="relative profile-dropdown">
                    <button
                        className="flex items-center gap-2 p-1.5 hover:bg-muted rounded-xl transition-colors max-w-[200px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (isLangDropdownOpen) setIsLangDropdownOpen(false);
                            if (isNotificationDropdownOpen) setIsNotificationDropdownOpen(false);
                            setIsProfileDropdownOpen(!isProfileDropdownOpen);
                        }}
                    >
                        {/* Profile Picture */}

                        <div className="relative flex-shrink-0">
                            <Avatar className="w-10 h-10">
                                <AvatarImage
                                    src={userData?.agent_profile?.agent_profile_photo}
                                    alt={userData?.agent_profile?.agent_name}
                                />
                                <AvatarFallback className="bg-muted text-muted-foreground text-xs font-medium">
                                    {userData?.agent_profile?.agent_name ? userData?.agent_profile?.agent_name.charAt(0).toUpperCase() : "U"}
                                </AvatarFallback>
                            </Avatar>
                            {/* Verified Badge */}
                            {userData?.is_agent_verified &&
                                <div className="absolute -bottom-0.5 -end-0.5 w-4 h-4 rounded-full flex items-center justify-center bg-card shadow-sm">
                                    <VerifiedAgentBadge color={webSettings?.system_color} width={12} height={12} />
                                </div>
                            }
                        </div>

                        {!isMobile && (
                            <div className="hidden lg:flex text-start flex-col items-start min-w-0 flex-1">
                                <div className="text-xs font-medium text-foreground truncate max-w-[120px]">
                                    {userData?.agent_profile?.agent_name}
                                </div>
                                <div className="text-xs text-muted-foreground truncate">
                                    {userData?.is_agent ? t("agentPanel") : t("userPanel")}
                                </div>
                            </div>
                        )}

                        <FaChevronDown
                            size={8}
                            className={`text-muted-foreground transition-transform duration-200 flex-shrink-0 ${isProfileDropdownOpen ? 'rotate-180' : ''
                                }`}
                        />
                    </button>

                    {/* Profile Dropdown Menu */}
                    {isProfileDropdownOpen && (
                        <div className={`absolute ${isRtl ? "left-0" : "right-0"} rtl:left-0 rtl:right-auto ltr:right-0 ltr:left-auto top-full z-[9999] mt-2 ${!isMobile ? 'w-64' : 'w-52'} bg-popover text-popover-foreground rounded-2xl shadow-card border border-border`}>
                            {/* Welcome Header */}
                            <div className="px-4 py-3 border-b border-border">
                                <div className="text-sm text-center font-medium text-foreground">
                                    {t("welcome")}! {userData?.agent_profile?.agent_name?.split(" ")[0]}
                                </div>
                                <button className="mt-2 w-full border border-border rounded-xl py-1.5 md:py-2 font-bold text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={handleSwitchToUserClick}>
                                    {t("switchToUser")}
                                </button>
                            </div>

                            {/* Menu Items */}
                            <div className="py-2">
                                {userData?.is_agent && (
                                    <button
                                        className="flex items-center gap-3 w-full px-4 py-3 text-start text-sm text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={() => handleProfileMenuClick('properties')}
                                    >
                                        <IoHomeOutline size={16} className="text-muted-foreground" />
                                        <span>{t("myProperties")}</span>
                                    </button>
                                )}
                                {userData?.is_agent && (
                                    <button
                                        className="flex items-center gap-3 w-full px-4 py-3 text-start text-sm text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={() => handleProfileMenuClick('project')}
                                    >
                                        <BiBuildingHouse size={16} className="text-muted-foreground" />
                                        <span>{t("myProject")}</span>
                                    </button>
                                )}

                                {userData?.is_agent && (
                                    <button
                                        className="flex items-center gap-3 w-full px-4 py-3 text-start text-sm text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={() => handleProfileMenuClick('booking')}
                                    >
                                        <FaCalendarAlt size={16} className="text-muted-foreground" />
                                        <span>{t("booking")}</span>
                                    </button>
                                )}

                                <button
                                    className="flex items-center gap-3 w-full px-4 py-3 text-start text-sm text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() => handleProfileMenuClick('profile')}
                                >
                                    <FaUser size={16} className="text-muted-foreground" />
                                    <span>{t("myProfile")}</span>
                                </button>

                                <button
                                    className="flex items-center gap-3 w-full px-4 py-3 text-start text-sm text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() => handleProfileMenuClick('notifications')}
                                >
                                    <FaBell size={16} className="text-muted-foreground" />
                                    <span>{t("notifications")}</span>
                                </button>
                            </div>

                            {/* Separator */}
                            <div className="border-t border-border"></div>
                        </div>
                    )}
                </div>


                {/* Add Property/Project Button */}
                {isAgent && (
                    <div className="text-sm text-muted-foreground flex-shrink-0">
                        {router?.asPath?.includes("dashboard") || router?.asPath?.includes("properties") ?
                            <button
                                className='flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity text-xs sm:text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                                onClick={(e) => handlePropertyAddCheck(e, router, t)}
                            >
                                <MdAddCircleOutline size={16} className="lg:w-5 lg:h-5" />
                                <span className="hidden lg:inline">{t("addProperty")}</span>
                                <span className="lg:hidden">Add</span>
                            </button>
                            :
                            router?.asPath?.includes("projects") ?
                                <button
                                    className='flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity text-xs sm:text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                                    onClick={(e) => handleProjectAddCheck(e, router, t)}
                                >
                                    <MdAddCircleOutline size={16} className="lg:w-5 lg:h-5" />
                                    <span className="hidden lg:inline">{t("addProject")}</span>
                                    <span className="lg:hidden">Add</span>
                                </button>
                                : null
                        }
                    </div>)}
            </div>
        </header>
    );
};

export default AgentHeader;