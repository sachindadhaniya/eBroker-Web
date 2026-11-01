import { fetchSeoSettings } from '@/api/fetchSeoSettings';
import { useLocalizedSeoMeta } from '@/hooks/useLocalizedSeoMeta';
import MetaData from '@/components/meta/MetaData';
import ProjectListingPage from '@/components/pagescomponents/ProjectListingPage';
import { ssrPrefetch } from '@/lib/ssrPrefetch';
import { createServerApiClient } from '@/api/serverApiClient';
import { getValidAuthToken } from '@/utils/serverAuthToken';
import { resolveLocaleAndCountryFromParams } from '@/utils/resolveLocaleAndCountryFromParams';
import { projectListingQueryDef } from '@/lib/projectListingQueries';
import { resolvedLocaleQueryDef, resolvedCountryIdQueryDef, webSettingsQueryDef, languageDataQueryDef, categoriesFilterQueryDef } from '@/lib/siteQueries';
import { storiesQueryDef } from '@/lib/storiesQueries';


const AllProjectsRoute = ({ seoData, pageName = "/projects/", lang }) => {
    const seo = useLocalizedSeoMeta({ keyPrefix: "seoSettings", fetchArg: "all-projects", seoData, ssrLang: lang, fetchSeo: fetchSeoSettings });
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
            <ProjectListingPage />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { params, req } = context;

        const { lang, activeCountryId } = await resolveLocaleAndCountryFromParams({ params, req });
        const authToken = getValidAuthToken(req);
        const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
        const pageName = `/${params.lang}/${params.country}/projects`;

        const seoData = await fetchSeoSettings("all-projects", lang);

        // Mirrors ProjectListing.jsx's default (no explicit query.filters, no locked filter, no location) filter state exactly.
        const defaultFilters = {
            keywords: "", category_id: "", city: "", state: "", country: "",
            posted_since: "", promoted: "", is_premium: "", most_viewed: "",
            most_liked: "", project_type: "",
        };

        const dehydratedState = await ssrPrefetch([
            projectListingQueryDef(defaultFilters, { latitude: "", longitude: "", radius: "", limit: 9, offset: 0 }, activeCountryId, lang, serverApi),
            resolvedLocaleQueryDef(lang),
            resolvedCountryIdQueryDef(activeCountryId),
            webSettingsQueryDef(),
            languageDataQueryDef(lang),
            categoriesFilterQueryDef(10, lang, serverApi),
            storiesQueryDef({ category_id: "", limit: 20, isUserLoggedIn: Boolean(authToken), activeCountryId }, serverApi),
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
export default AllProjectsRoute