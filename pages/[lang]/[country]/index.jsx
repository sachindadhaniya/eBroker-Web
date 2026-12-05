import MetaData from "@/components/meta/MetaData";
import HomePage from "@/components/pagescomponents/HomePage";
import GoogleOneTap from "@/components/auth/GoogleOneTap";
import { fetchSeoSettings } from "@/api/fetchSeoSettings";
import { useLocalizedSeoMeta } from "@/hooks/useLocalizedSeoMeta";
import { createServerApiClient } from "@/api/serverApiClient";
import { getValidAuthToken } from "@/utils/serverAuthToken";
import { getLocationParamsFromCookie } from "@/utils/serverLocation";
import { resolveLocaleAndCountryFromParams } from "@/utils/resolveLocaleAndCountryFromParams";
import { ssrPrefetch } from "@/lib/ssrPrefetch";
import {
  homepageSectionsQueryDef,
  homepagePropertySectionsQueryDef,
  homepageProjectSectionsQueryDef,
  homepageOtherSectionsQueryDef,
  homePageCitiesQueryDef,
  homeAdBannersQueryDef,
  ssrHomepageContextQueryDef,
} from "@/lib/homepageQueries";
import {
  resolvedLocaleQueryDef,
  webSettingsQueryDef,
  languageDataQueryDef,
} from "@/lib/siteQueries";

/**
 * Root page that handles language redirection based on SEO settings
 */
export default function Home({ seoData, pageName, dehydratedState, lang }) {
  // The homepage row has no page name; "homepage" only keys the cache, the fetch asks for the default row
  const seo = useLocalizedSeoMeta({
    keyPrefix: "seoSettings",
    fetchArg: "homepage",
    seoData,
    ssrLang: lang,
    fetchSeo: (_page, urlLang) => fetchSeoSettings("", urlLang),
  });

  return (
    <>
      <MetaData
        title={seo?.meta_title}
        description={seo?.meta_description}
        keywords={seo?.meta_keywords}
        ogImage={seo?.meta_image}
        pageName={pageName}
        language={lang}
        structuredData={seo?.schema_markup}
      />
      <GoogleOneTap />
      <HomePage />
    </>
  );
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  const INVALID_LOCALE_SEGMENTS = new Set([
    "category",
    "parameter_img",
    "assets",
    "_next",
    "storage",
    "api",
    "static",
    "images",
    "favicon.ico",
  ]);

  serverSidePropsFunction = async (context) => {
    const { params, req } = context;
    const rawLang = params?.lang || "";
    const rawCountry = params?.country || "";
    if (
      rawLang.includes(".") ||
      rawCountry.includes(".") ||
      INVALID_LOCALE_SEGMENTS.has(rawLang.toLowerCase()) ||
      INVALID_LOCALE_SEGMENTS.has(rawCountry.toLowerCase())
    ) {
      return { notFound: true };
    }

    const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req });

    const pageName = `/${params.lang}/${params.country}`;
    const authToken = getValidAuthToken(req);
    const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });

    // Mirrors the user_location cookie (LocationCookieSync) if saved, else {} — matches Home.jsx's pre-geolocation default so the client recognizes a matching cache and skips refetch either way. isUserLoggedIn mirrors whether a valid auth_token cookie was present, so the backend can personalize this SSR response and the queryKey still matches the client's useAuthStatus() on hydration.
    const homepageLocationParams = getLocationParamsFromCookie(req);
    const isUserLoggedIn = Boolean(authToken);

    const [seoData, dehydratedState] = await Promise.all([
      fetchSeoSettings("", lang),
      ssrPrefetch([
        ssrHomepageContextQueryDef({
          homepageLocationParams,
          isUserLoggedIn,
          activeCountryId,
        }),
        homepageSectionsQueryDef({ activeLanguage: lang, activeCountryId }, serverApi),
        homepagePropertySectionsQueryDef({ homepageLocationParams, isUserLoggedIn, activeLanguage: lang, activeCountryId }, serverApi),
        homepageProjectSectionsQueryDef({ homepageLocationParams, activeLanguage: lang, activeCountryId }, serverApi),
        homepageOtherSectionsQueryDef({ homepageLocationParams, isUserLoggedIn, activeLanguage: lang, activeCountryId }, serverApi),
        homePageCitiesQueryDef({ activeLanguage: lang, activeCountryId }, serverApi),
        homeAdBannersQueryDef({ activeCountryId }, serverApi),
        resolvedLocaleQueryDef(lang),
        webSettingsQueryDef(),
        languageDataQueryDef(lang),
      ]),
    ]);

    return {
      props: {
        seoData,
        pageName,
        dehydratedState,
        lang,
      },
    };
  };
}

export const getServerSideProps = serverSidePropsFunction;
