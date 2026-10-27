import { GET_SEO_SETTINGS } from '@/api/apiEndpoints';
import MetaData from '@/components/meta/MetaData';
import axios from 'axios';
import AgentDetailsPage from '@/components/pagescomponents/AgentDetailsPage';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { fetchDefaultLocale } from '@/api/fetchDefaultLocale';
import { agentDetailQueryDef, agentProjectsQueryDef } from '@/lib/agentDetailQueries';
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef, advancedFilterDataQueryDef } from '@/lib/siteQueries';

const fetchDataFromSeo = async () => {
    try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_SEO_SETTINGS}?page=agent-details`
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
                title={seoData?.data?.[0]?.title}
                description={seoData?.data?.[0]?.description}
                keywords={seoData?.data?.[0]?.keywords}
                ogImage={seoData?.data?.[0]?.image}
                pageName={pageName}
                structuredData={seoData?.data?.[0]?.schema_markup}
            />
            <AgentDetailsPage />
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
        const pageName = `/agent-details/${slugValue}/?lang=${lang}`;

        const seoData = await fetchDataFromSeo();

        const dehydratedState = await ssrPrefetch([
            agentDetailQueryDef({ slug: slugValue, isAdmin: query?.is_admin === "true", limit: 8 }, serverApi),
            agentProjectsQueryDef({ slug: slugValue, isAdmin: query?.is_admin === "true", limit: 6 }, serverApi),
            resolvedLocaleQueryDef(lang),
            webSettingsQueryDef(),
            languageDataQueryDef(lang),
            categoriesFilterQueryDef(10, lang, serverApi),
            advancedFilterDataQueryDef(lang, serverApi),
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
