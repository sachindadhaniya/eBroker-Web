import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import PropertyList from '@/components/pagescomponents/PropertyList';
import MetaData from '@/components/meta/MetaData';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { getValidAuthToken } from '@/utils/serverAuthToken';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { buildPropertyListFilters } from '@/utils/propertyListFilters';
import { buildPropertyApiParams } from '@/utils/helperFunction';
import { propertyListQueryDef, propertyListAdBannersQueryDef } from '@/lib/propertyListQueries';
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef, advancedFilterDataQueryDef } from '@/lib/siteQueries';
import { storiesQueryDef } from '@/lib/storiesQueries';


const AllPropertiesRoute = ({ seoData, pageName = "/properties/", lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "all-properties", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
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
            <PropertyList />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, query, req } = context;

        const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req });
        const authToken = getValidAuthToken(req);
        const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
        const pageName = `/${params.lang}/${params.country}/properties`;
        const seoData = await fetchSeoSettings("all-properties", lang);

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
                pageName,
                dehydratedState,
                lang,
            },
        };
    };
}

export const getServerSideProps = serverSidePropsFunction;
export default AllPropertiesRoute