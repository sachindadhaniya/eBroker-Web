"use client";
import '../src/styles/print.css';
import { TranslationProvider } from "@/components/context/TranslationContext";
import ErrorBoundary from "@/components/error/ErrorBoundary";
import { store, getPersistor } from "@/redux/store";
import "@/styles/globals.css";
import { Router, useRouter } from "next/router";
import Script from "next/script";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { useEffect, useRef, useState, startTransition } from "react";
import { Toaster } from "react-hot-toast";
import { Provider, useSelector } from "react-redux";
import { QueryClient, QueryClientProvider, HydrationBoundary } from "@tanstack/react-query";
import "react-phone-input-2/lib/style.css";
import "leaflet/dist/leaflet.css";
import { Public_Sans } from "next/font/google";
import dynamic from "next/dynamic";
import { isGoogleMapsProvider } from "@/utils/mapProvider";
import { hasAdvertisingConsent, hasAnalyticsConsent } from "@/utils/cookieConsent";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import MicrosoftClarity from "@/components/analytics/MicrosoftClarity";
import GoogleRedirectHandler from "@/components/auth/GoogleRedirectHandler";
import AuthCookieSync from "@/components/auth/AuthCookieSync";
import LocationCookieSync from "@/components/location/LocationCookieSync";
import WhiteLabelTenantSync from "@/components/whitelabel/WhiteLabelTenantSync";
import { trackPageview, clearGACookies, clearClarityCookies } from "@/utils/analytics";

// Tracks the current pathname, updated via routeChangeComplete — window.location.pathname can't be used in routeChangeStart for popstate (back/forward) since the browser updates the URL before any JS fires, so it would already point to the destination page.
let _trackedPathname = typeof window !== 'undefined' ? window.location.pathname : '/';

// FCMProvider: registers service worker and global foreground listener; loaded client-side only (SSR disabled) to avoid hydration issues.
const FCMProvider = dynamic(
  () => import("@/providers/FCMProvider"),
  { ssr: false }
);

const publicSans = Public_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const MapProviderAssets = () => {
  const webSettings = useSelector((state) => state.WebSetting?.data);

  if (!webSettings || !isGoogleMapsProvider(webSettings)) {
    return null;
  }

  return (
    <Script
      id="google-maps-api"
      src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API}&libraries=places&loading=async`}
      strategy="afterInteractive"
    />
  );
};

export default function App({ Component, pageProps }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: parseInt(process.env.NEXT_PUBLIC_API_STALE_TIME) || 0,
        refetchOnWindowFocus: false,
        retry: 3,
      },
    }
  })) // 👈 stable client

  // getPersistor() starts redux-persist's localStorage read + REHYDRATE dispatch; calling it post-mount wrapped in startTransition ensures it never lands before React finishes the client's first hydration render, preventing hydration mismatches and Suspense de-opts.
  useEffect(() => {
    startTransition(() => {
      getPersistor();
    });
  }, []);

  const [adConsentGranted, setAdConsentGranted] = useState(() =>
    typeof window !== 'undefined' ? hasAdvertisingConsent() : false
  );

  useEffect(() => {
    setAdConsentGranted(hasAdvertisingConsent());
    const onConsentChange = () => setAdConsentGranted(hasAdvertisingConsent());
    window.addEventListener('cookieConsentChanged', onConsentChange);
    return () => window.removeEventListener('cookieConsentChanged', onConsentChange);
  }, []);

  const [gaConsentGranted, setGaConsentGranted] = useState(() =>
    typeof window !== 'undefined' ? hasAnalyticsConsent() : false
  );
  const gaConsentRef = useRef(gaConsentGranted);

  useEffect(() => {
    setGaConsentGranted(hasAnalyticsConsent());
    const onGaConsentChange = () => {
      const granted = hasAnalyticsConsent();
      setGaConsentGranted(granted);
      if (!granted) {
        clearGACookies();
        clearClarityCookies();
      }
    };
    window.addEventListener('cookieConsentChanged', onGaConsentChange);
    return () => window.removeEventListener('cookieConsentChanged', onGaConsentChange);
  }, []);

  useEffect(() => {
    gaConsentRef.current = gaConsentGranted;
  }, [gaConsentGranted]);

  useEffect(() => {
    const onGaRouteChange = (url) => {
      if (gaConsentRef.current) trackPageview(url);
    };
    Router.events.on('routeChangeComplete', onGaRouteChange);
    return () => Router.events.off('routeChangeComplete', onGaRouteChange);
  }, []);

  // NProgress (SAFE)
  useEffect(() => {
    const start = () => NProgress.start()
    const done = () => NProgress.done()
    const saveScroll = () => {
      if (_trackedPathname === '/') {
        sessionStorage.setItem('__scroll_/', String(window.scrollY))
      }
    }
    const trackPath = (url) => {
      _trackedPathname = url.split('?')[0]
    }

    Router.events.on("routeChangeStart", saveScroll)
    Router.events.on("routeChangeStart", start)
    Router.events.on("routeChangeComplete", done)
    Router.events.on("routeChangeComplete", trackPath)
    Router.events.on("routeChangeError", done)

    return () => {
      Router.events.off("routeChangeStart", saveScroll)
      Router.events.off("routeChangeStart", start)
      Router.events.off("routeChangeComplete", done)
      Router.events.off("routeChangeComplete", trackPath)
      Router.events.off("routeChangeError", done)
    }
  }, [])

  // Chunk load error handler (SAFE)
  useEffect(() => {
    const onRouteError = (err) => {
      if (err?.message?.includes("Loading chunk")) {
        NProgress.done()
        window.location.reload()
      }
    }

    Router.events.on("routeChangeError", onRouteError)
    return () => Router.events.off("routeChangeError", onRouteError)
  }, [])

  // Font (Vuexy Public Sans)
  useEffect(() => {
    document.body.classList.add(publicSans.className);
  }, []);

  const router = useRouter();
  const [needsPannellum, setNeedsPannellum] = useState(false);

  // Check if the current page needs Pannellum (property or project detail pages)
  useEffect(() => {
    const path = router.asPath;
    const isPannellumNeeded = path.includes('/property-details/') ||
      path.includes('/project-details/') ||
      path.includes('/my-property/') ||
      path.includes('/my-project/');
    setNeedsPannellum(isPannellumNeeded);
  }, [router.asPath]);

  return (
    <>
      {needsPannellum && (
        <>
          <link
            rel="stylesheet"
            href="https://cdn.jsdelivr.net/npm/pannellum@2.5.7/build/pannellum.css"
          />
          <Script
            src="https://cdn.jsdelivr.net/npm/pannellum@2.5.7/build/pannellum.js"
            strategy="afterInteractive"
          />
        </>
      )}
      {adConsentGranted && process.env.NEXT_PUBLIC_ADSENSE_ID && (
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_ID}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}
      {gaConsentGranted && <GoogleAnalytics />}
      {gaConsentGranted && <MicrosoftClarity />}
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <HydrationBoundary state={pageProps.dehydratedState}>
            <Provider store={store}>
              <MapProviderAssets />
              <FCMProvider />
              <TranslationProvider>
                <GoogleRedirectHandler />
                <AuthCookieSync />
                <LocationCookieSync />
                <WhiteLabelTenantSync />
                <Component {...pageProps} />
                <Toaster
                  position="top-center"
                  toastOptions={{
                    style: {
                      maxWidth: "min(90vw, 500px)"
                    }
                  }}
                />
              </TranslationProvider>
            </Provider>
          </HydrationBoundary>
        </QueryClientProvider>
      </ErrorBoundary>
    </>
  );
}
