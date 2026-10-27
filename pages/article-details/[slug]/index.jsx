import { GET_ARTICLES } from '@/api/apiEndpoints';
import MetaData from '@/components/meta/MetaData';
import ArticleDetailsPage from '@/components/pagescomponents/ArticleDetailsPage';
import axios from 'axios';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { fetchDefaultLocale } from '@/api/fetchDefaultLocale';
import { articleDetailQueryDef } from '@/lib/articleDetailQueries';
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';

const fetchDataFromSeo = async (slug) => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_ARTICLES}?slug_id=${slug}&with_seo=1`
        );

        const SEOData = response.data;


        return SEOData;
    } catch (error) {
        console.error("Error fetching data:", error);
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
            <ArticleDetailsPage />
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
        const serverApi = createServerApiClient({ locale: lang });
        const pageName = `/article-details/${slugValue}/?lang=${lang}`;

        const seoData = await fetchDataFromSeo(slugValue);

        const dehydratedState = await ssrPrefetch([
            articleDetailQueryDef(slugValue, lang, serverApi),
            resolvedLocaleQueryDef(lang),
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
export default index