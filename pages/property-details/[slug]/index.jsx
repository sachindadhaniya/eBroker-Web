import { GET_PROPETRES } from '@/api/apiEndpoints';
import MetaData from '@/components/meta/MetaData';
import PropertyDetailPage from '@/components/pagescomponents/PropertyDetailPage.jsx';
import axios from 'axios';
import { loadPropertyDetailSsr, propertyContextSignal } from '@/lib/propertyDetailSsr';
import { fetchDefaultLocale } from '@/api/fetchDefaultLocale';

const fetchDataFromSeo = async (slug, signal) => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_PROPETRES}?slug_id=${slug}&with_seo=1`,
            { signal }
        );

        const SEOData = response.data;

        return SEOData;
    } catch (error) {
        if (!signal?.aborted) console.error("Error fetching data:", error);
        return null;
    }
};

const index = ({ seoData, pageName }) => {
    return (
        <div>
            <MetaData
                title={seoData?.data?.[0]?.meta_title}
                description={seoData?.data?.[0]?.meta_description}
                keywords={seoData?.data?.[0]?.meta_keywords}
                ogImage={seoData?.data?.[0]?.meta_image}
                pageName={pageName}
                structuredData={seoData?.data?.[0]?.schema_markup}
            />
            <PropertyDetailPage />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { query, params, req } = context;

        const slugValue = params?.slug;
        let lang = query?.lang || req.cookies?.lang;
        if (!lang) {
            lang = (await fetchDefaultLocale(propertyContextSignal())) || "en";
        }
        const activeCountryId = req.cookies?.country_id || "";
        const pageName = `/property-details/${slugValue}/?lang=${lang}`;

        const { seoData, dehydratedState } = await loadPropertyDetailSsr({
            slug: slugValue, lang, activeCountryId,
            fetchSeo: (signal) => fetchDataFromSeo(slugValue, signal),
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
export default index