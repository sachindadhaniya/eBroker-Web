import { GET_SEO_SETTINGS } from "@/api/apiEndpoints";
import MetaData from "@/components/meta/MetaData";
import axios from "axios";
import PropertiesOnMapPage from "@/components/pagescomponents/PropertiesOnMapPage";
import { ssrPrefetch } from "@/lib/ssrPrefetch";
import { createServerApiClient } from "@/api/serverApiClient";
import { fetchDefaultLocale } from "@/api/fetchDefaultLocale";
import { propertyOnMapQueryDef } from "@/lib/propertyMapQueries";
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef, advancedFilterDataQueryDef } from "@/lib/siteQueries";

const fetchDataFromSeo = async () => {
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_SEO_SETTINGS}?page=properties-on-map`
    );

    const SEOData = response.data;


    return SEOData;
  } catch (error) {
    console.error("Error fetching data:", error);
    return null;
  }
};

const index = ({ seoData, pageName = "/properties-on-map/" }) => {
  return (
    <div>
      <MetaData
        title={seoData?.data?.[0]?.title}
        description={seoData?.data?.[0]?.description}
        keywords={seoData?.data?.[0]?.keywords}
        ogImage={seoData?.data?.[0]?.image}
        pageName={pageName}
        structuredData={seoData?.data?.[0]?.schema_markup}
      />
      <PropertiesOnMapPage />
    </div>
  );
};

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
  serverSidePropsFunction = async (context) => {
    const { query, req } = context;

    let lang = query?.lang || req.cookies?.lang;
    if (!lang) {
      lang = (await fetchDefaultLocale()) || "en";
    }
    const serverApi = createServerApiClient({ locale: lang });
    const pageName = `/properties-on-map/?lang=${lang}`;

    const seoData = await fetchDataFromSeo();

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
export default index;
