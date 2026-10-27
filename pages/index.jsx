import MetaData from "@/components/meta/MetaData";
import HomePage from "@/components/pagescomponents/HomePage";
import GoogleOneTap from "@/components/auth/GoogleOneTap";
import { fetchSeoMeta } from "@/api/fetchSeoMeta";
import { fetchDefaultLocale } from "@/api/fetchDefaultLocale";
import { createServerApiClient } from "@/api/serverApiClient";
import { getValidAuthToken } from "@/utils/serverAuthToken";
import { getLocationParamsFromCookie } from "@/utils/serverLocation";
import { ssrPrefetch } from "@/lib/ssrPrefetch";
import {
  homepageSectionsQueryDef,
  homepagePropertySectionsQueryDef,
  homepageProjectSectionsQueryDef,
  homepageOtherSectionsQueryDef,
  homePageMapQueryDef,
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
  return (
    <>
      <MetaData
        title={seoData?.data?.[0]?.title}
        description={seoData?.data?.[0]?.description}
        keywords={seoData?.data?.[0]?.keywords}
        ogImage={seoData?.data?.[0]?.image}
        pageName={pageName}
        language={lang}
        structuredData={seoData?.data?.[0]?.schema_markup}
      />
      <GoogleOneTap />
      <HomePage />
    </>
  );
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { query, req } = context;

    // Priority: URL param -> cookie (sticky prior selection) -> the site's own configured default language (multi-lingual sites are rarely English-first) -> "en" as a last resort if that lookup fails; a hardcoded "en" fallback would be wrong for any site whose admin-configured default is e.g. "pt"/"ar"/"fr".
    let lang = query?.lang || req.cookies?.lang;
    if (!lang) {
      lang = (await fetchDefaultLocale()) || "en";
    }
    const pageName = `/?lang=${lang}`;
    const activeCountryId = req.cookies?.country_id || "";
    const authToken = getValidAuthToken(req);

    const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });

    // Mirrors the user_location cookie (LocationCookieSync) if saved, else {} — matches Home.jsx's pre-geolocation default so the client recognizes a matching cache and skips refetch either way. isUserLoggedIn mirrors whether a valid auth_token cookie was present, so the backend can personalize this SSR response and the queryKey still matches the client's useAuthStatus() on hydration.
    const homepageLocationParams = getLocationParamsFromCookie(req);
    const isUserLoggedIn = Boolean(authToken);

    const [seoData, dehydratedState] = await Promise.all([
      fetchSeoMeta(serverApi),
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
        homePageMapQueryDef({ activeLanguage: lang, activeCountryId }, serverApi),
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
