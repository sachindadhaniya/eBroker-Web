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
 * Root page that handles language-specific routing (e.g. /[lang]/)
 */
export default function Home({ seoData, pageName, dehydratedState, lang }) {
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
  serverSidePropsFunction = async (context) => {
    const { params = {}, req } = context;
    const country = params.country || "all";
    const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({
      params: { ...params, country },
      req,
    });

    const pageName = `/${params.lang}`;
    const authToken = getValidAuthToken(req);
    const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });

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

