import { GET_SEO_SETTINGS } from '@/api/apiEndpoints'
import MetaData from '@/components/meta/MetaData'
import axios from 'axios'
import ListingsPage from '@/components/pagescomponents/ListingsPage'
import { ssrPrefetch } from '@/lib/ssrPrefetch'
import { createServerApiClient } from '@/api/serverApiClient'
import { fetchDefaultLocale } from '@/api/fetchDefaultLocale'
import { getValidAuthToken } from '@/utils/serverAuthToken'
import { categoriesListQueryDef, agentsListQueryDef, articlesListQueryDef, ssrAllListingsContextQueryDef } from '@/lib/allListingsQueries'
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries'

const fetchDataFromSeo = async (page) => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_SEO_SETTINGS}?page=${page}`
        );

        const SEOData = response.data;

        return SEOData;
    } catch (error) {
        console.error("Error fetching data:", error);
        return null;
    }
};
const index = ({ seoData, pageName }) => {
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
            <ListingsPage />
        </div>
    )
}
let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async ({ params, query, req }) => {
        const { slug } = params;
        const resolvedSlug = ["categories", "agents", "articles"].includes(slug) ? slug : "categories";

        let lang = query?.lang || req.cookies?.lang;
        if (!lang) {
            lang = (await fetchDefaultLocale()) || "en";
        }
        const activeCountryId = req.cookies?.country_id || "";
        const authToken = getValidAuthToken(req);
        const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
        const pageName = '/all/' + slug + '/?lang=' + lang;
        const seoData = await fetchDataFromSeo(slug);

        const limit = 8; // matches AllListings.jsx's own `limit` constant
        const pageOneParams =
            resolvedSlug === "categories"
                ? { limit: String(limit), offset: "0", passHasProperty: false, latitude: query?.latitude || "", longitude: query?.longitude || "", radius: query?.radius || "" }
                : resolvedSlug === "agents"
                ? { limit: String(limit), offset: "0" }
                : { limit: String(limit), offset: "0", category_id: query?.category_id || "" };
        const pageOneQueryDef =
            resolvedSlug === "agents" ? agentsListQueryDef(pageOneParams, { activeLanguage: lang, activeCountryId, isUserLoggedIn: Boolean(authToken) }, serverApi)
            : resolvedSlug === "articles" ? articlesListQueryDef(pageOneParams, { activeLanguage: lang, activeCountryId }, serverApi)
            : categoriesListQueryDef(pageOneParams, { activeLanguage: lang, activeCountryId }, serverApi);

        const dehydratedState = await ssrPrefetch([
            pageOneQueryDef,
            ssrAllListingsContextQueryDef({ isUserLoggedIn: Boolean(authToken) }),
            resolvedLocaleQueryDef(lang),
            resolvedCountryIdQueryDef(activeCountryId),
            webSettingsQueryDef(),
            languageDataQueryDef(lang),
        ]);

        return {
            props: { seoData, slug, pageName, dehydratedState, lang },
        };
    };
}
export const getServerSideProps = serverSidePropsFunction;
export default index