import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import AgentDashboardPage from '@/components/pagescomponents/AgentDashboardPage';
import MetaData from '@/components/meta/MetaData';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';


const UserSlugPage = ({ slug, seoData, pageName, lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "chat", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
    let metaTitle = '', metaDescription = '', metaKeywords = '', metaImage = '', page = '';
    if (slug?.[0] === 'chat') {
        metaTitle = seo?.meta_title;
        metaDescription = seo?.meta_description;
        metaKeywords = seo?.meta_keywords;
        metaImage = seo?.meta_image;
        page = pageName;
    } else {
        metaTitle = process.env.NEXT_PUBLIC_META_TITLE;
        metaDescription = seo?.meta_description;
        metaKeywords = seo?.meta_keywords;
        metaImage = seo?.meta_image;
        page = pageName;
    }

    return (
        <div>
            <MetaData
                title={metaTitle}
                description={metaDescription}
                keywords={metaKeywords}
                pageName={page}
                robots="noindex, nofollow"
                structuredData={seo?.schema_markup}
            />
            <AgentDashboardPage />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, req } = context;
        const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
        const slug = params?.slug;
        const pageName = `/${params.lang}/${params.country}/agent/${slug?.join('/')}`;
        const seoData = await fetchSeoSettings("chat", lang);
        return {
            props: {
                seoData,
                lang,
                pageName,
                slug,
            },
        };
    };
}

export const getServerSideProps = serverSidePropsFunction;

export default UserSlugPage 