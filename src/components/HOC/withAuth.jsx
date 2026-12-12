"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Loader from "@/components/ui/loaders/Loader";
import { useTranslation } from "@/components/context/TranslationContext";
import { useAuthStatus } from '@/hooks/useAuthStatus';
import { useSelector } from 'react-redux';
import toast from "react-hot-toast";

// Base private routes without dynamic slugs
const PRIVATE_ROUTES = [
    "/user",
    "/agent",
    "/agency",
    "/builder",
    "/owner/dashboard",
    "/service-provider",
    "/my-property",
    "/my-project",
    "/all-personalized-feeds",
    "/become-agent-form",
    "/become-agent",
    "/become-agency-form",
    "/become-builder-form",
    "/developer/crm",
    "/developer/dashboard",
    "/developer/bookings",
    "/developer/projects"
];

const isPrivateRoute = (currentPath) =>
    PRIVATE_ROUTES.some((route) => currentPath === route || currentPath.startsWith(`${route}/`));

const withAuth = (WrappedComponent) => {
    const Wrapper = (props) => {
        const t = useTranslation()
        const router = useRouter();
        const { lang } = router?.query ?? {};

        const isUserLoggedIn = useAuthStatus();

        // Use useSelector instead of direct store.getState() to prevent undefined access
        const userData = useSelector(state => state?.User?.data);
        const hasSubscription = useSelector(state => state?.WebSetting?.data?.subscription);
        const isPremiumUser = useSelector(state => state?.WebSetting?.data?.is_premium);

        // router.asPath is valid during SSR too (unlike router.isReady), so public routes can start already-authorized synchronously, keeping them server-renderable/crawlable instead of showing the Loader. Gated behind NEXT_PUBLIC_SEO==="true" (VPS/SSR builds only) — the static-export build prerenders with no request context and must keep its original always-gated behavior unchanged.
        const isSsrBuild = process.env.NEXT_PUBLIC_SEO === "true";
        const currentPath = router?.asPath?.split("?")?.[0] || "";
        const skipInitialGate = isSsrBuild && !isPrivateRoute(currentPath);

        const [isAuthorized, setIsAuthorized] = useState(skipInitialGate);
        const [authChecked, setAuthChecked] = useState(skipInitialGate);
        const wasLoggedInRef = useRef(isUserLoggedIn);
        const loginToastShownRef = useRef(false);

        useEffect(() => {
            if (!router.isReady) {
                return;
            }

            const currentPath = router.asPath?.split("?")?.[0] || "";

            // Updated subscription routes to support dynamic slugs
            const subscriptionRoutes = ["/user/properties", "/user/add-project"];

            const premiumUserRoutes = [
                // `/project-details/lang=${lang}`, // Base path for dynamic slugs
                "/property-details"  // Base path for dynamic slugs
            ];

            // Check if current path exactly matches one of the private routes
            const isPrivateRouteMatch = isPrivateRoute(currentPath);

            // const isPremiumUserRoute = premiumUserRoutes.some((route) =>
            //     currentPath === route || currentPath.startsWith(`${route}/`)
            // );

            if (isPrivateRouteMatch && !isUserLoggedIn) {
                const lostAuthAfterBeingLoggedIn = wasLoggedInRef.current;

                if (!lostAuthAfterBeingLoggedIn && !loginToastShownRef.current) {
                    toast.error(t("pleaseLoginToAccess"));
                    loginToastShownRef.current = true;
                }

                setIsAuthorized(false);
                setAuthChecked(true);
                router.push(`/?lang=${lang}`);
                return;
            }
            // else if (isPremiumUserRoute && !isPremiumUser) {
            //     setIsAuthorized(false);
            //     Swal.fire({
            //         title: t("oops"),
            //         text: t("notPremiumUser"),
            //         icon: "warning",
            //         allowOutsideClick: false,
            //         showCancelButton: false,
            //         customClass: {
            //             confirmButton: "Swal-confirm-buttons",
            //             cancelButton: "Swal-cancel-buttons",
            //         },
            //         confirmButtonText: t("ok"),
            //     }).then((result) => {
            //         if (result.isConfirmed) {
            //             router.push(`/?lang=${lang}`);
            //         }
            //     });
            //     setAuthChecked(true);
            //     return;
            // } 
            else {
                setIsAuthorized(true);
            }

            setAuthChecked(true);
            wasLoggedInRef.current = isUserLoggedIn;

            if (isUserLoggedIn || !isPrivateRouteMatch) {
                loginToastShownRef.current = false;
            }
        }, [userData, router, hasSubscription, isPremiumUser, isUserLoggedIn, lang, t]);

        if (!authChecked) {
            return <Loader />;
        }

        return isAuthorized ? <WrappedComponent {...props} /> : null;
    };

    return Wrapper;
};

export default withAuth;
