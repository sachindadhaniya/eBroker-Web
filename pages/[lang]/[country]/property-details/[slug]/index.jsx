import { GET_PROPETRES } from '@/api/apiEndpoints';
import MetaData from '@/components/meta/MetaData';
import PropertyDetailPage from '@/components/pagescomponents/PropertyDetailPage.jsx';
import axios from 'axios';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import { loadPropertyDetailSsr, propertyContextSignal } from '@/lib/propertyDetailSsr';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';

const fetchDataFromSeo = async (slug, lang, signal) => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_PROPETRES}?slug_id=${slug}&with_seo=1`,
            // Content-Language makes the API resolve translated_meta_* for the active language
            { headers: { "Content-Language": lang }, signal }
        );

        const SEOData = response.data;

        return SEOData;
    } catch (error) {
        if (!signal?.aborted) console.error("Error fetching data:", error);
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
        const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req, signal: propertyContextSignal() });
        const pageName = `/${params.lang}/${params.country}/property-details/${slugValue}/`;

        const { seoData, dehydratedState } = await loadPropertyDetailSsr({
            slug: slugValue, lang, activeCountryId,
            unresolvedCountry: Boolean(params.country && params.country !== 'all' && activeCountryId == null),
            fetchSeo: (signal) => fetchDataFromSeo(slugValue, lang, signal),
        });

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