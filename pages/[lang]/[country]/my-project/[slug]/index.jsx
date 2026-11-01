import { GET_PROJECT_DETAILS } from '@/api/apiEndpoints';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import MetaData from '@/components/meta/MetaData';
import UserProjectDetailsPage from '@/components/pagescomponents/UserProjectDetailsPage';
import axios from 'axios';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';

const fetchDataFromSeo = async (slug, lang) => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_PROJECT_DETAILS}?slug_id=${slug}&with_seo=1`,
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

const MyProjectRoute = ({ seoData, pageName, lang }) => {
    const seo = useLocalizedSeoMeta({
        keyPrefix: "myProjectSeoMeta",
        seoData,
        ssrLang: lang,
        fetchSeo: (slug, urlLang) => fetchDataFromSeo(encodeURIComponent(slug), urlLang),
    });

    return (
        <div>
            <MetaData
                title={seo?.meta_title}
                description={seo?.meta_description}
                keywords={seo?.meta_keywords}
                ogImage={seo?.meta_image}
                pageName={pageName}
                robots="noindex, nofollow"
            />
            <UserProjectDetailsPage />
        </div>
    )
}

let serverSidePropsFunction;
if (process.env.NEXT_PUBLIC_SEO === 'true') {
    serverSidePropsFunction = async (context) => {
        const { params, req } = context;
        const encodedSlug = encodeURIComponent(params?.slug);
        const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
        const pageName = `/${params.lang}/${params.country}/my-project/${encodedSlug}`;
        const seoData = await fetchDataFromSeo(encodedSlug, lang);
        return {
            props: { seoData, pageName, lang },
        };
    }
}

export const getServerSideProps = serverSidePropsFunction;
export default MyProjectRoute