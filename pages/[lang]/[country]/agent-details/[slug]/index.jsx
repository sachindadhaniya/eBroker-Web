import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from '@/components/meta/MetaData';
import AgentDetailsPage from '@/components/pagescomponents/AgentDetailsPage';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { agentDetailQueryDef, agentProjectsQueryDef } from '@/lib/agentDetailQueries';
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef, advancedFilterDataQueryDef } from '@/lib/siteQueries';


const AgentDetailsRoute = ({ seoData, pageName, lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "agent-details", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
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
            <AgentDetailsPage />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, query, req } = context;
        const slugValue = params?.slug;

        const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
        const serverApi = createServerApiClient({ locale: lang });
        const pageName = `/${params.lang}/${params.country}/agent-details/${slugValue}`;

        const seoData = await fetchSeoSettings("agent-details", lang);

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

export default AgentDetailsRoute
