import { contextSignal, loadContactProjectsSsr } from '@/lib/contactProjectsSsr';
import MetaData from '@/components/meta/MetaData';
import ProjectListingPage from '@/components/pagescomponents/ProjectListingPage';
import { createServerApiClient } from '@/api/serverApiClient';
import { getValidAuthToken } from '@/utils/serverAuthToken';
import { fetchDefaultLocale } from '@/api/fetchDefaultLocale';
import { projectListingQueryDef } from '@/lib/projectListingQueries';
import { resolvedCountryIdQueryDef, categoriesFilterQueryDef } from '@/lib/siteQueries';
import { storiesQueryDef } from '@/lib/storiesQueries';

const index = ({ seoData, pageName = "/projects/" }) => {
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
            <ProjectListingPage />
        </div>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        const { query, req } = context;

        let lang = query?.lang || req.cookies?.lang;
        if (!lang) {
            lang = (await fetchDefaultLocale(contextSignal())) || "en";
        }
        const activeCountryId = req.cookies?.country_id || "";
        const authToken = getValidAuthToken(req);
        const serverApi = createServerApiClient({ locale: lang, countryId: activeCountryId, authToken });
        const pageName = `/projects/?lang=${lang}`;

        // Mirrors ProjectListing.jsx's default (no explicit query.filters, no locked filter, no location) filter state exactly.
        const defaultFilters = {
            keywords: "", category_id: "", city: "", state: "", country: "",
            posted_since: "", promoted: "", is_premium: "", most_viewed: "",
            most_liked: "", project_type: "",
        };

        const queries = [
            projectListingQueryDef(defaultFilters, { latitude: "", longitude: "", radius: "", limit: 9, offset: 0 }, activeCountryId, lang, serverApi),
            resolvedCountryIdQueryDef(activeCountryId),
            categoriesFilterQueryDef(10, lang, serverApi),
            storiesQueryDef({ category_id: "", limit: 20, isUserLoggedIn: Boolean(authToken), activeCountryId }, serverApi),
        ];
        const { seoData, dehydratedState } = await loadContactProjectsSsr({
            page: 'all-projects', lang, serverApi, queries,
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