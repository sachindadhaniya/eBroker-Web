import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from "@/components/meta/MetaData";
import PropertiesOnMapPage from "@/components/pagescomponents/PropertiesOnMapPage";
import { ssrPrefetch } from "@/lib/ssrPrefetch";
import { createServerApiClient } from "@/api/serverApiClient";
import { resolveLocaleAndCountryFromParams } from "@/utils/resolveLocaleAndCountryFromParams";
import { propertyOnMapQueryDef } from "@/lib/propertyMapQueries";
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef, advancedFilterDataQueryDef } from "@/lib/siteQueries";


const PropertiesOnMapRoute = ({ seoData, pageName = "/properties-on-map/", lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "properties-on-map", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
  return (
    <div>
      <MetaData
        title={seo?.meta_title}
        description={seo?.meta_description}
        keywords={seo?.meta_keywords}
        ogImage={seo?.meta_image}
        pageName={pageName}
        structuredData={seo?.schema_markup}
      />
      <PropertiesOnMapPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { params, req } = context;

    const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
    const serverApi = createServerApiClient({ locale: lang });
    const pageName = `/${params.lang}/${params.country}/properties-on-map`;

    const seoData = await fetchSeoSettings("properties-on-map", lang);

    // Default (no filter) apiParams matching PropertiesOnMap.jsx's initializeFiltersFromURL default branch, so the prefetched queryKey matches the client's first-render apiParams; deliberately doesn't cover ?filters=... deep links since client re-encoding isn't guaranteed byte-identical to the incoming string.
    const apiParams = { filters: "" };

    const dehydratedState = await ssrPrefetch([
      propertyOnMapQueryDef(apiParams, { activeLanguage: lang }, serverApi),
      resolvedLocaleQueryDef(lang),
      webSettingsQueryDef(),
      languageDataQueryDef(lang),
      advancedFilterDataQueryDef(lang, serverApi),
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
export default PropertiesOnMapRoute;
