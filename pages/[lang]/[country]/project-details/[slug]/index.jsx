import { GET_PROJECT_DETAILS } from '@/api/apiEndpoints';
import MetaData from '@/components/meta/MetaData';
import axios from 'axios';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import ProjectDetailsPage from '@/components/pagescomponents/ProjectDetailsPage';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { projectDetailQueryDef } from '@/lib/projectDetailQueries';
import { resolvedLocaleQueryDef, webSettingsQueryDef, languageDataQueryDef } from '@/lib/siteQueries';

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

const ProjectDetailsRoute = ({ seoData, pageName, lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "projectSeoMeta", seoData, ssrLang: lang, fetchSeo: fetchDataFromSeo });

    return (
        <div>
            <MetaData
                title={seo?.meta_title}
                description={seo?.meta_description}
                keywords={seo?.meta_keywords}
                ogImage={seo?.meta_image}
                pageName={pageName}
            />
            <ProjectDetailsPage />
        </div>
    )
}
let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, req } = context;
        const slugValue = params?.slug;

        const { lang } = await resolveLocaleAndCountryFromParams({ params, req });
        const serverApi = createServerApiClient({ locale: lang });
        const pageName = `/${params.lang}/${params.country}/project-details/${slugValue}`;

        const seoData = await fetchDataFromSeo(slugValue, lang);

        const dehydratedState = await ssrPrefetch([
            projectDetailQueryDef(slugValue, lang, serverApi),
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
export default ProjectDetailsRoute