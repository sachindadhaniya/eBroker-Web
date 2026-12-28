import PropertyList from '@/components/pagescomponents/PropertyList';
import MetaData from '@/components/meta/MetaData';
import axios from 'axios';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import { GET_CATEGORIES } from '@/api/apiEndpoints';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { getValidAuthToken } from '@/utils/serverAuthToken';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { buildPropertyListFilters } from '@/utils/propertyListFilters';
import { buildPropertyApiParams } from '@/utils/helperFunction';
import { propertyListQueryDef, propertyListAdBannersQueryDef } from '@/lib/propertyListQueries';
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef, advancedFilterDataQueryDef } from '@/lib/siteQueries';
import { storiesQueryDef } from '@/lib/storiesQueries';

const fetchDataFromSeo = async (slug, lang) => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_CATEGORIES}?slug_id=${slug}&with_seo=1`,
            // Content-Language makes the API resolve the meta fields for the active language
            { headers: { "Content-Language": lang } }
        );

        const SEOData = response.data;


        return SEOData;
    } catch (error) {
        console.error("Error fetching data:", error);
        return null;
    }
};

const CategoryPropertiesPage = ({ seoData, pageName, slug, categoryId, lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "categorySeoMeta", seoData, ssrLang: lang, fetchSeo: fetchDataFromSeo });

    // // Handle potential missing slug during initial render
    const categorySlugName = typeof slug === 'string' ? slug : '';
    // Ideally, fetch the actual category name based on the slug for a better title
    const formattedCategoryName = categorySlugName.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()); // Basic formatting

    const fallbackTitle = categorySlugName
        ? `${formattedCategoryName} Properties - ${process.env.NEXT_PUBLIC_META_TITLE || 'Square29'}`
        : `Category Properties - ${process.env.NEXT_PUBLIC_META_TITLE || 'Square29'}`;
    const metaTitle = seo?.meta_title || fallbackTitle;

    return (
        <div>
            <MetaData
                title={metaTitle}
                description={seo?.meta_description}
                keywords={seo?.meta_keywords}
                ogImage={seo?.meta_image}
                pageName={pageName}
                structuredData={seo?.schema_markup}
            />
            {/* Pass the categorySlug prop */}
            <PropertyList isCategoryPage={true} initialCategoryId={categoryId} />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, query, req } = context;
        const slugValue = params?.slug;

        const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req });
        const authToken = getValidAuthToken(req);
        const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
        const pageName = `/${params.lang}/${params.country}/properties/category/${slugValue}`;

        const seoData = await fetchDataFromSeo(slugValue, lang);
        const categoryId = seoData?.data?.[0]?.id || "";

        const filters = buildPropertyListFilters({
            query,
            isCategoryPage: true,
            categorySlug: slugValue,
            lockedFilter: null,
            locationData: {},
        });
        const apiParams = buildPropertyApiParams(filters, {
            isCategoryPage: true,
            categorySlug: slugValue,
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
            storiesQueryDef({ category_id: categoryId, limit: 20, isUserLoggedIn: Boolean(authToken), activeCountryId }, serverApi),
        ]);

        return {
            props: {
                seoData,
                slug: slugValue,
                pageName,
                categoryId,
                dehydratedState,
                lang,
            },
        };
    };
}
export const getServerSideProps = serverSidePropsFunction;
export default CategoryPropertiesPage;