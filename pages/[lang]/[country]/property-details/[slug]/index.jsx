import { GET_PROPETRES } from '@/api/apiEndpoints';
import MetaData from '@/components/meta/MetaData';
import PropertyDetailPage from '@/components/pagescomponents/PropertyDetailPage.jsx';
import axios from 'axios';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { propertyDetailQueryDef, propertyDetailAdBannersQueryDef } from '@/lib/propertyDetailQueries';
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';

const fetchDataFromSeo = async (slug, lang) => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_PROPETRES}?slug_id=${slug}&with_seo=1`,
            // Content-Language makes the API resolve translated_meta_* for the active language
            { headers: { "Content-Language": lang } }
        );

        const SEOData = response.data;

        return SEOData;
    } catch (error) {
        console.error("Error fetching data:", error);
        return null;
    }
};

const PropertyDetailsRoute = ({ seoData, pageName, lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "propertySeoMeta", seoData, ssrLang: lang, fetchSeo: fetchDataFromSeo });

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
            <PropertyDetailPage />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, req } = context;

        const slugValue = params?.slug;
        const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req });
        const serverApi = createServerApiClient({ locale: lang });
        const pageName = `/${params.lang}/${params.country}/property-details/${slugValue}/`;

        const seoData = await fetchDataFromSeo(slugValue, lang);

        const dehydratedState = await ssrPrefetch([
            propertyDetailQueryDef(slugValue, lang, serverApi),
            propertyDetailAdBannersQueryDef({ activeCountryId }, serverApi),
            resolvedLocaleQueryDef(lang),
            resolvedCountryIdQueryDef(activeCountryId),
            webSettingsQueryDef(),
            languageDataQueryDef(lang),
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
export default PropertyDetailsRoute