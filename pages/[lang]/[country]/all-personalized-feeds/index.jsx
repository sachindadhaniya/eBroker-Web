import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from '@/components/meta/MetaData';
import UserPersonalizedFeedsPage from '@/components/pagescomponents/UserPersonalizedFeedsPage';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';



const AllPersonalizedFeedsRoute = ({ seoData, pageName = "/all-personalized-feeds/", lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "featured-properties", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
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
            <UserPersonalizedFeedsPage />
        </div>
    )
}
let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, req } = context;
        const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
        const pageName = `/${params.lang}/${params.country}/all-personalized-feeds`;
        const seoData = await fetchSeoSettings("featured-properties", lang);
        // Pass the fetched data as props to the page component
        return {
            props: {
                seoData,
                lang,
                pageName,
            },
        };
    };
}
export const getServerSideProps = serverSidePropsFunction;
export default AllPersonalizedFeedsRoute