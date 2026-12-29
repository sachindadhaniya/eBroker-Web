import { BiHeart, BiLogIn } from "react-icons/bi";
import { BiBuildingHouse, BiMessageSquareDetail, BiBell, BiDollarCircle, BiUserX, BiCreditCard, BiNews, BiTachometer, BiUserCheck } from "react-icons/bi";
import { FaRegCircleUser } from "react-icons/fa6";
import { RiAdvertisementLine } from "react-icons/ri";
import { FaExclamation, FaRegCalendarAlt } from "react-icons/fa";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
import { useRouter } from "next/router";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useDispatch, useSelector } from "react-redux";
import { logout, setRole } from "@/redux/slices/authSlice";
import { isDemoMode } from "@/utils/helperFunction";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { deleteUser, getAuth } from "firebase/auth";
import { deleteUserAccountApi } from "@/api/apiRoutes";
import FirebaseData from "@/utils/Firebase";
import { VerifiedUserBadge } from "@/utils/helperFunction";
import { MdOutlineVerifiedUser } from "react-icons/md";
import WorkspaceRoleSwitcher from "../common/WorkspaceRoleSwitcher";
import { useSwitchRoleOnLeave } from "@/hooks/useSwitchRoleOnLeave";
import { useRouteLocale } from "@/hooks/useRouteLocale";
import { useSiteDefaultLanguage } from "@/hooks/useSiteDefaultLanguage";
import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { staticLocaleArgs } from "@/utils/staticLocaleArgs";
import { isSuperAdmin } from "@/utils/rbac";
import { canAccessRoleProgram } from "@/utils/roleExclusivity";

export default function UserDropDown({ user, handleLogout, onClose }) {
    const t = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch()
    const switchToAgentOnLeave = useSwitchRoleOnLeave("agent");
    const { activeLang, activeCountrySlug } = useRouteLocale();
    const defaultLang = useSiteDefaultLanguage();
    const mode = process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr";

    const getLocalizedHref = (href) => {
        if (!href) return "/";
        const [pathPart, queryPart] = href.split("?");
        const localized = buildLocalizedPath({
            href: pathPart,
            lang: activeLang || defaultLang,
            countrySlug: activeCountrySlug || "all",
            defaultLang,
            mode,
            ...staticLocaleArgs(),
        });
        if (!queryPart) return localized;
        const searchParams = new URLSearchParams(queryPart);
        searchParams.delete("lang");
        searchParams.delete("country");
        const qs = searchParams.toString();
        return qs ? `${localized}?${qs}` : localized;
    };
    const { signOut } = FirebaseData();
    const userData = useSelector((state) => state?.User?.data)
    const webSettings = useSelector(state => state.WebSetting?.data);
    const isMobileAndTabletScreen = useMediaQuery("(max-width: 1024px)");
    const isAgentOwnListingDetailsPage =
        router?.pathname?.startsWith("/agent/my-property") ||
        router?.pathname?.startsWith("/agent/my-project");
    const isAgent = userData?.become_agent_status === "approved" && userData?.is_agent === true;
    const isAgentVerificationPending = userData?.become_agent_status === "pending";
    const isAgentVerificationRejected = userData?.become_agent_status === "rejected";
    const isAgentVerificationNotApplied = userData?.become_agent_status === "not_applied"
    const isBecomeAgentPage = router?.pathname === "/become-agent";
    const isUserDashboardPages = router?.asPath?.startsWith("/user/");

    const clearDeletedAccountSession = () => {
        dispatch(logout());
        dispatch(setRole({ data: "user" }));
        signOut();
    };

    // Handle delete account functionality
    const handleDeleteAccount = async () => {
        if (isDemoMode() && userData?.is_demo_user) {
            Swal.fire({
                title: t("opps"),
                text: t("notAllowdDemo"),
                icon: "warning",
                showCancelButton: false,
                customClass: {
                    confirmButton: "Swal-confirm-buttons",
                    cancelButton: "Swal-cancel-buttons",
                },
                confirmButtonText: t("ok"),
                cancelButtonText: t("cancel"),
            });
            return; // Stop further execution
        }

        // Initialize Firebase Authentication
        const auth = getAuth();

        // Get the currently signed-in user
        const user = auth?.currentUser;

        Swal.fire({
            title: t("areYouSure"),
            text: t("youNotAbelToRevertThis"),
            icon: "warning",
            showCancelButton: true,
            customClass: {
                confirmButton: "Swal-confirm-buttons",
                cancelButton: "Swal-cancel-buttons",
            },
            cancelButtonColor: "#d33",
            confirmButtonText: t("yes"),
            cancelButtonText: t("cancel"),
        }).then(async (result) => {
            if (result.isConfirmed) {
                // Delete the user
                if (user) {
                    try {
                        // Firebase deleteUser returns undefined on success
                        await deleteUser(user);

                        // After successful Firebase deletion, call the API
                        await deleteUserAccountApi();

                        // Handle success
                        clearDeletedAccountSession();
                        toast.success(t("accountDeletedSuccessfully"));
                        router.push("/");
                    } catch (error) {
                        console.error("Error deleting user:", error.message);
                        if (error.code === "auth/requires-recent-login") {
                            clearDeletedAccountSession();
                            toast.error(error.message);
                            router.push("/");
                        }
                    }
                } else {
                    try {
                        await deleteUserAccountApi();
                        clearDeletedAccountSession();
                        toast.success(t("accountDeletedSuccessfully"));
                        router.push("/");
                    } catch (err) {
                        console.error(err);
                    }
                }
            } else {
                console.error("delete account process canceled ");
            }
        });
    };


    const menuItems = [
        ...(isUserDashboardPages ? [{ icon: <BiHeart className="size-4 md:size-5" />, label: t("favourites"), route: getLocalizedHref("/user/favourites") }] : []),
        ...(isUserDashboardPages ? [{ icon: <BiUserCheck className="size-4 md:size-5" />, label: t("followings"), route: getLocalizedHref("/user/followings") }] : []),
        { icon: <FaRegCircleUser className="size-4 md:size-5" />, label: t("myProfile"), route: getLocalizedHref("/user/profile") },
        { icon: <BiBuildingHouse className="size-4 md:size-5" />, label: t("myListing"), route: getLocalizedHref("/user/listings?tab=properties") },
        ...(isMobileAndTabletScreen ? [{ icon: <RiAdvertisementLine className="size-4 md:size-5" />, label: t("myAdvertisements"), route: getLocalizedHref("/user/advertisement?tab=properties") }] : []),
        ...(isMobileAndTabletScreen ? [{ icon: <FaRegCalendarAlt className="size-4 md:size-5" />, label: t("myAppointments"), route: getLocalizedHref("/user/appointments") }] : []),
        { icon: <BiMessageSquareDetail className="size-4 md:size-5" />, label: t("messages"), route: getLocalizedHref("/user/chat") },
        { icon: <BiBell className="size-4 md:size-5" />, label: t("notifications"), route: getLocalizedHref("/user/notifications") },
        ...(isMobileAndTabletScreen ? [{ icon: <BiNews className="size-4 md:size-5" />, label: t("personalizedFeeds"), route: getLocalizedHref("/user/personalized-feeds") }] : []),
        { icon: <BiCreditCard className="size-4 md:size-5" />, label: t("mySubscriptions"), route: getLocalizedHref("/user/my-subscriptions") },
        ...(isMobileAndTabletScreen ? [{ icon: <BiDollarCircle className="size-4 md:size-5" />, label: t("billingAndInvoices") || t("transactionHistory") || "Billing & Invoices", route: getLocalizedHref("/user/transaction-history") }] : []),
        ...(isUserDashboardPages ? [{ icon: <BiUserX className="size-4 md:size-5" />, label: t("deleteAccount"), route: getLocalizedHref("/user/delete-account"), onClick: handleDeleteAccount }] : []),
    ];

    const agentMenuItems = [
        { icon: <BiTachometer className="size-4 md:size-5" />, label: t("myDashboard"), route: getLocalizedHref("/agent/dashboard") },
        { icon: <BiBuildingHouse className="size-4 md:size-5" />, label: t("myProperties"), route: getLocalizedHref("/agent/properties") },
        { icon: <BiBuildingHouse className="size-4 md:size-5" />, label: t("myProjects"), route: getLocalizedHref("/agent/projects") },
        { icon: <FaRegCalendarAlt className="size-4 md:size-5" />, label: t("bookings"), route: getLocalizedHref("/agent/bookings") },
        { icon: <BiMessageSquareDetail className="size-4 md:size-5" />, label: t("messages"), route: getLocalizedHref("/agent/chat") },
        { icon: <BiBell className="size-4 md:size-5" />, label: t("notifications"), route: getLocalizedHref("/agent/notifications") },
        { icon: <FaRegCircleUser className="size-4 md:size-5" />, label: t("myProfile"), route: getLocalizedHref("/agent/profile") },
    ];

    const showAgentOwnListingMenu = isAgent && isAgentOwnListingDetailsPage;
    const activeMenuItems = showAgentOwnListingMenu ? agentMenuItems : menuItems;
    const showSwitchToAgentButton = !showAgentOwnListingMenu && (isAgent || isAgentVerificationPending);

    const handleSwitchToAgentClick = () => {
        onClose?.();

        if (isAgent) {
            switchToAgentOnLeave();
            return router.push(getLocalizedHref("/agent/dashboard"))
        } else if (userData?.become_agent_status === "not_applied" && userData?.is_agent === false) {
            return router.push(getLocalizedHref("/become-agent"))
        } else if (isAgentVerificationPending) {
            return router.push(getLocalizedHref("/agent/dashboard"))
        }
    }



    return (
        <div className="dropdown-content absolute end-[-30px] md:end-0 top-full z-50 mt-1 md:mt-3 min-w-[250px] w-full md:min-w-[300px] max-h-[calc(100vh-100px)] md:max-h-[calc(100vh-120px)] flex flex-col rounded-b-2xl bg-popover text-popover-foreground shadow-card border border-border overflow-hidden">
            {/* User Info Section */}
            <div className={`flex items-center gap-3 p-3 md:p-4 flex-shrink-0 ${!isMobileAndTabletScreen && !showSwitchToAgentButton ? "border-b" : "border-b-0"} newBorderColor`}>
                <div className=" border border-leadBorder p-0.5 flex-shrink-0 rounded-full">
                    {user?.profile ? (
                        <ImageWithPlaceholder
                            src={user?.profile}
                            alt={user?.name}
                            width={56}
                            height={56}
                            className="rounded-full border aspect-[44/44] md:aspect-[56/56] h-11 w-11 md:h-14 md:w-14"
                        />
                    ) : (
                        <div className="rounded-full md:h-14 md:w-14 h-10 w-10 flex items-center justify-center primaryBg text-primary-foreground text-xl font-bold uppercase border shrink-0">
                            {(user?.name || user?.email)?.charAt(0)}
                        </div>
                    )}
                </div>
                <div className={`flex min-w-0 flex-col overflow-hidden`}>
                    <p className="flex w-full min-w-0 items-center gap-1 font-bold text-lg brandColor">
                        <span className="min-w-0 flex-1 truncate" title={user?.name}>
                            {user?.name}
                        </span>
                        {userData?.is_user_verified ? <VerifiedUserBadge color={webSettings?.system_color || "#0453fb"} width={20} height={20} /> : null}
                    </p>
                    <p className="text-sm leadColor truncate">{user?.email}</p>
                </div>
            </div>

            {/* Multi-Role Workspace Switcher */}
            <div className="px-3 md:px-4 py-2 bg-muted/50 border-b newBorderColor">
                <WorkspaceRoleSwitcher isMobile={true} />
            </div>

            {/* Quick Multi-Role Portal Navigation */}
            <div className="px-3 md:px-4 py-2 border-b newBorderColor flex flex-wrap gap-1.5 flex-shrink-0">
                {((isSuperAdmin(userData) || userData?.is_owner || userData?.is_owner_locked) && canAccessRoleProgram(userData, "owner")) && (
                    <button
                        className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-info/10 text-info hover:bg-info/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => { onClose?.(); router.push(getLocalizedHref("/owner/dashboard")); }}
                    >
                        Owner Hub
                    </button>
                )}
                {((isSuperAdmin(userData) || userData?.is_agent || isAgent) && canAccessRoleProgram(userData, "agent")) && (
                    <button
                        className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => { onClose?.(); router.push(getLocalizedHref("/agent/dashboard")); }}
                    >
                        Agent CRM
                    </button>
                )}
                {((isSuperAdmin(userData) || userData?.is_agency || userData?.become_agency_status === "approved") && canAccessRoleProgram(userData, "agency")) && (
                    <button
                        className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => { onClose?.(); router.push(getLocalizedHref("/agency/dashboard")); }}
                    >
                        Agency Portal
                    </button>
                )}
                {((isSuperAdmin(userData) || userData?.is_builder || userData?.become_builder_status === "approved") && canAccessRoleProgram(userData, "builder")) && (
                    <button
                        className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-warning/15 text-warning hover:bg-warning/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => { onClose?.(); router.push(getLocalizedHref("/builder/dashboard")); }}
                    >
                        Builder Studio
                    </button>
                )}
            </div>

            {showSwitchToAgentButton ? (
                <div className="px-3 md:px-4 pb-3 md:pb-4 border-b newBorderColor flex-shrink-0">
                    <button className="w-full border leadBorder rounded-xl py-1 md:py-2 font-bold secondryTextColor focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={handleSwitchToAgentClick}>
                        {t("switchToAgent")}
                    </button>
                </div>) : null}

            {isMobileAndTabletScreen && isAgentVerificationNotApplied && !isBecomeAgentPage ? (
                <div className="px-3 md:px-4 pb-3 md:pb-4 border-b newBorderColor flex-shrink-0">
                    <button className="w-full flex justify-center items-center gap-2 border leadBorder rounded-xl py-2 md:py-2 font-bold secondryTextColor hover:brandBg hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={handleSwitchToAgentClick}>
                        <MdOutlineVerifiedUser className="w-5 h-5" />
                        {t("becomeAgent")}
                    </button>
                </div>
            ) : isMobileAndTabletScreen && isAgentVerificationRejected && !isBecomeAgentPage ?
                (
                    <div className="px-3 md:px-4 pb-3 md:pb-4 border-b newBorderColor flex-shrink-0">
                        <button className="w-full flex justify-center items-center gap-2 border leadBorder rounded-xl py-2 md:py-2 font-bold secondryTextColor hover:brandBg hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => router?.push(getLocalizedHref("/become-agent"))}>
                            <FaExclamation className="w-5 h-5" />
                            {t("requestRejected")}
                        </button>
                    </div>
                ) : null}

            <div className={`px-4 py-2 flex-1 min-h-0 overflow-y-auto ${isMobileAndTabletScreen && !isAgent && isBecomeAgentPage ? "border-t" : ""} newBorderColor`}>
                {activeMenuItems.map((item, index) => (
                    <button
                        key={index}
                        onClick={() => {
                            onClose?.();

                            if (item.onClick) {
                                item.onClick();
                            } else {
                                router.push(item.route);
                            }
                        }}
                        className="w-full flex items-center gap-1 md:gap-2 p-2 md:p-3 brandColor rounded-xl hover:primaryBg hover:text-primary-foreground transition-colors font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {item.icon}
                        <span className="text-base md:text-lg">{item.label}</span>
                    </button>
                ))}
            </div>


            {!showAgentOwnListingMenu ? (
                <div className="p-4 pt-2 border-t newBorderColor flex-shrink-0">
                    <button className="w-full flex items-center text-destructive-foreground gap-2 rounded-xl p-2 md:p-3 bg-destructive hover:bg-destructive/90 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => {
                        onClose?.();
                        handleLogout();
                    }}>
                        <BiLogIn className="size-4 md:size-5" />
                        <span className="text-base md:text-lg">{t("logout")}</span>
                    </button>
                </div>
            ) : null}
        </div>
    );
}
