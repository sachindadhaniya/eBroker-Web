import PropertyList from '@/components/pagescomponents/PropertyList';
import MetaData from '@/components/meta/MetaData';
import axios from 'axios';
import { GET_SEO_SETTINGS } from '@/api/apiEndpoints';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { getValidAuthToken } from '@/utils/serverAuthToken';
import { fetchDefaultLocale } from '@/api/fetchDefaultLocale';
import { buildPropertyListFilters } from '@/utils/propertyListFilters';
import { buildPropertyApiParams } from '@/utils/helperFunction';
import { propertyListQueryDef, propertyListAdBannersQueryDef } from '@/lib/propertyListQueries';
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef, advancedFilterDataQueryDef } from '@/lib/siteQueries';
import { storiesQueryDef } from '@/lib/storiesQueries';

const fetchDataFromSeo = async () => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_SEO_SETTINGS}?page=all-properties`
        );

        const SEOData = response.data;


        return SEOData;
    } catch (error) {
        console.error("Error fetching data:", error);
        return null;
    }
};

const index = ({ seoData, pageName = "/properties/" }) => {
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
            <PropertyList />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { query, req } = context;

        let lang = query?.lang || req.cookies?.lang;
        if (!lang) {
            lang = (await fetchDefaultLocale()) || "en";
        }
        const activeCountryId = req.cookies?.country_id || "";
        const authToken = getValidAuthToken(req);
        const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
        const pageName = `/properties/?lang=${lang}`;
        const filters = buildPropertyListFilters({
            query,
            isCityPage: false,
            isCategoryPage: false,
            lockedFilter: null,
            locationData: {},
        });
        const apiParams = buildPropertyApiParams(filters, {
            isCityPage: false,
            isCategoryPage: false,
            sortBy: "",
            limit: 9,
            offset: 0,
        });

        const [seoData, dehydratedState] = await Promise.all([
            fetchDataFromSeo(),
            ssrPrefetch([
                propertyListQueryDef(apiParams, activeCountryId, lang, serverApi),
                propertyListAdBannersQueryDef({ activeCountryId }, serverApi),
                resolvedLocaleQueryDef(lang),
                resolvedCountryIdQueryDef(activeCountryId),
                webSettingsQueryDef(),
                languageDataQueryDef(lang),
                categoriesFilterQueryDef(10, lang, serverApi),
                advancedFilterDataQueryDef(lang, serverApi),
                storiesQueryDef({ category_id: "", limit: 20, isUserLoggedIn: Boolean(authToken), activeCountryId }, serverApi),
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
export default index