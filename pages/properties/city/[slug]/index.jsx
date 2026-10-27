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
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_SEO_SETTINGS}?page=properties-nearby-city`
        );

        const SEOData = response.data;


        return SEOData;
    } catch (error) {
        console.error("Error fetching data:", error);
        return null;
    }
};

const CityPropertiesPage = ({ seoData, slug, pageName = "/properties/city/" }) => {

    const slugName = `Properties in ${slug?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} - ${process.env.NEXT_PUBLIC_META_TITLE}`;
    return (
        <div>
            <MetaData
                title={seoData?.data?.[0]?.title || slugName}
                description={seoData?.data?.[0]?.description}
                keywords={seoData?.data?.[0]?.keywords}
                ogImage={seoData?.data?.[0]?.image}
                pageName={pageName}
                structuredData={seoData?.data?.[0]?.schema_markup}
            />
            {/* Pass the citySlug prop */}
            <PropertyList isCityPage={true} />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, query, req } = context;
        const slugValue = params?.slug;

        let lang = query?.lang || req.cookies?.lang;
        if (!lang) {
            lang = (await fetchDefaultLocale()) || "en";
        }
        const activeCountryId = req.cookies?.country_id || "";
        const authToken = getValidAuthToken(req);
        const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
        const path = `/properties/city/${slugValue}/?lang=${lang}`;

        const seoData = await fetchDataFromSeo(slugValue);

        const filters = buildPropertyListFilters({
            query,
            isCityPage: true,
            citySlug: slugValue,
            lockedFilter: null,
            locationData: {},
        });
        const apiParams = buildPropertyApiParams(filters, {
            isCityPage: true,
            citySlug: slugValue,
            sortBy: "",
            limit: 9,
            offset: 0,
        });

        const dehydratedState = await ssrPrefetch([
            propertyListQueryDef(apiParams, activeCountryId, lang, serverApi),
            propertyListAdBannersQueryDef({ activeCountryId }, serverApi),
            resolvedLocaleQueryDef(lang),
            resolvedCountryIdQueryDef(activeCountryId),
            webSettingsQueryDef(),
            languageDataQueryDef(lang),
            categoriesFilterQueryDef(10, lang, serverApi),
            advancedFilterDataQueryDef(lang, serverApi),
            storiesQueryDef({ category_id: "", limit: 20, isUserLoggedIn: Boolean(authToken), activeCountryId }, serverApi),
        ]);

        return {
            props: {
                seoData,
                slug: slugValue,
                pageName: path,
                dehydratedState,
                lang,
            },
        };
    };
}
export const getServerSideProps = serverSidePropsFunction;

export default CityPropertiesPage